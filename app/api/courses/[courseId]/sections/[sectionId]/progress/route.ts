import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { ensureEnrollment, issueCertificateIfEligible } from "@/lib/learning";

export const POST = async (
  req: NextRequest,
  { params }: { params: { courseId: string; sectionId: string } }
) => {
  try {
    const { userId } = auth();
    const { isCompleted } = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { courseId, sectionId } = params;

    const course = await db.course.findUnique({
      where: { id: courseId },
      select: { id: true, isPublished: true },
    });

    if (!course) {
      return new NextResponse("Course Not Found", { status: 404 });
    }

    const section = await db.section.findUnique({
      where: { id: sectionId, courseId },
      select: { id: true },
    });

    if (!section) {
      return new NextResponse("Section Not Found", { status: 404 });
    }

    await ensureEnrollment(userId, courseId);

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
    console.log("[sectionId_progress_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
};
