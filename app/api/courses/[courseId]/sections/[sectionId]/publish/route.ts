import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";

export const POST = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string; sectionId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { courseId, sectionId } = params;

    const course = await db.course.findUnique({
      where: {
        id: courseId,
        instructorId: userId,
      },
    });

    if (!course) {
      return new NextResponse("Course Not Found", { status: 404 });
    }

    const section = await db.section.findUnique({
      where: {
        id: sectionId,
        courseId,
      },
    });

    const muxData = await db.muxData.findUnique({
      where: {
        sectionId,
      },
    });

    if (!section || !section.title || !section.description) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const publishedSection = await db.section.update({
      where: {
        id: sectionId,
        courseId,
      },
      data: {
        isPublished: true,
      },
    });

    return NextResponse.json(publishedSection, { status: 200 });
  } catch (err) {
    return errorResponse("section_publish_POST", err);
  }
}