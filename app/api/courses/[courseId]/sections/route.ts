import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";

export const POST = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const course = await db.course.findUnique({
      where: { id: params.courseId, instructorId: userId },
    });

    if (!course) {
      return new NextResponse("Course Not Found", { status: 404 });
    }

    const lastSection = await db.section.findFirst({
      where: { courseId: params.courseId },
      orderBy: { position: "desc" },
    });

    const newPosition = lastSection ? lastSection.position + 1 : 0;

    const { title } = await req.json();

    const newSection = await db.section.create({
      data: {
        title,
        courseId: params.courseId,
        position: newPosition,
      },
    });

    return NextResponse.json(newSection, { status: 200 });
  } catch (err) {
    return errorResponse("sections_POST", err);
  }
};
