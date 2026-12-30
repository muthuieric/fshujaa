import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { getCourseWithAccess } from "@/lib/access";
import { NextRequest, NextResponse } from "next/server";
import { ensureEnrollment, issueCertificateIfEligible } from "@/lib/learning";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { lessonPositionSchema, lessonProgressSchema } from "@/lib/validation";

const OFFLINE_DAYS = 30;

/** When an offline lesson was finished. The device's clock can be wrong, so it's kept within the last 30 days. */
const finishedAt = (value?: Date) => {
  const now = Date.now();
  return new Date(Math.min(now, Math.max(value?.getTime() ?? now, now - OFFLINE_DAYS * 24 * 60 * 60 * 1000)));
};

type Props = { params: Promise<{ courseId: string; sectionId: string }> };

/** Remembers that a student opened a lesson, and where they are in its video. */
export const PATCH = async (req: NextRequest, props: Props) => {
  try {
    const { courseId, sectionId } = await props.params;
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = lessonPositionSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid position", { status: 400 });

    // Only for courses they've joined, so previews don't turn up in My Learning
    const section = await db.section.findFirst({
      where: { id: sectionId, courseId, isPublished: true, course: { enrollments: { some: { studentId: userId } } } },
      select: { id: true },
    });
    if (section) {
      const data = { openedAt: new Date(), ...parsed.data };
      await db.progress.upsert({ where: { studentId_sectionId: { studentId: userId, sectionId } }, update: data, create: { studentId: userId, sectionId, ...data } });
    }
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return errorResponse("sectionId_progress_PATCH", err);
  }
};

export const POST = async (
  req: NextRequest,
  props: Props) => {
  const params = await props.params;
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    await requireReady(userId);

    const parsed = lessonProgressSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid progress", { status: 400 });
    const { isCompleted, studentId } = parsed.data;
    // On a shared phone, someone else may have signed in since the lesson was finished
    if (studentId && studentId !== userId) return new NextResponse("Another student finished this lesson", { status: 409 });

    const { courseId, sectionId } = params;

    const access = await getCourseWithAccess(userId, courseId);

    if (!access) {
      return new NextResponse("Course Not Found", { status: 404 });
    }

    if (!access.hasAccess) {
      return new NextResponse("Payment required", { status: 402 });
    }

    const section = await db.section.findUnique({
      where: { id: sectionId, courseId, isPublished: true },
      select: { id: true },
    });

    if (!section) {
      return new NextResponse("Section Not Found", { status: 404 });
    }

    if (!access.isInstructor) {
      await ensureEnrollment(userId, courseId);
    }

    const where = { studentId_sectionId: { studentId: userId, sectionId } };
    const existing = await db.progress.findUnique({ where });
    if (isCompleted && existing?.isCompleted) {
      // Already done: keep the day they first finished it, because streaks count on it
      return NextResponse.json({ ...existing, certificateNo: null });
    }

    const data = { isCompleted, completedAt: isCompleted ? finishedAt(parsed.data.completedAt) : null, openedAt: new Date() };
    const progress = await db.progress.upsert({ where, update: data, create: { studentId: userId, sectionId, ...data } });

    let certificateNo: string | null = null;
    if (isCompleted) {
      const hadCertificate = (await db.certificate.count({ where: { studentId: userId, courseId } })) > 0;
      const certificate = await issueCertificateIfEligible(userId, courseId);
      // Sent only the first time, so the student is taken to it once
      if (certificate && !hadCertificate) certificateNo = certificate.certificateNo;
    }

    return NextResponse.json({ ...progress, certificateNo });
  } catch (err) {
    return errorResponse("sectionId_progress_POST", err);
  }
};
