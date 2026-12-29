import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";

export const POST = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string; sectionId: string, resourceId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { courseId, sectionId, resourceId } = params;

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

    if (!section) {
      return new NextResponse("Section Not Found", { status: 404 });
    }

    await db.resource.delete({
      where: {
        id: resourceId,
        sectionId,
      },
    });
    
    return NextResponse.json("Resource deleted", { status: 200 });
  } catch (err) {
    return errorResponse("resourceId_DELETE", err);
  }
};
