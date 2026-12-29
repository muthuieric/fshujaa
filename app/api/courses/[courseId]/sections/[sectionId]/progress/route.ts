import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { getCourseWithAccess } from "@/lib/access";
import { NextRequest, NextResponse } from "next/server";
import { ensureEnrollment, issueCertificateIfEligible } from "@/lib/learning";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";

export const POST = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string; sectionId: string }> }) => {
  const params = await props.params;
  try {
    const { userId } = await auth();
    const { isCompleted } = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    await requireReady(userId);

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

    const progress = await db.progress.upsert({
      where: {
        studentId_sectionId: {
          studentId: userId,
          sectionId,
        },
      },
      update: {
        isCompleted: !!isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
      create: {
        studentId: userId,
        sectionId,
        isCompleted: !!isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
    });

    if (isCompleted) {
      await issueCertificateIfEligible(userId, courseId);
    }

    return NextResponse.json(progress, { status: 200 });
  } catch (err) {
    return errorResponse("sectionId_progress_POST", err);
  }
};
