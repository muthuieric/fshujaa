import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";

export const PUT = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { list } = await req.json();

    const course = await db.course.findUnique({
      where: {
        id: params.courseId,
        instructorId: userId,
      },
    });

    if (!course) {
      return new NextResponse("Course not found", { status: 404 });
    }

    for (let item of list) {
      await db.section.update({
        where: {
          id: item.id,
          courseId: params.courseId,
        },
        data: {
          position: item.position,
        },
      });
    }

    return new NextResponse("Reorder sections successfully", { status: 200 });
  } catch (err) {
    console.log("[reorder_PUT]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
};
