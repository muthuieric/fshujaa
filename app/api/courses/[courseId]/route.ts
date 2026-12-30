import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { courseUpdateSchema } from "@/lib/validation";
import { deleteVideo } from "@/lib/video";
import { errorResponse } from "@/lib/api";

export const PATCH = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();
    const { courseId } = params;
    const parsed = courseUpdateSchema.safeParse(await req.json());

    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    if (!parsed.success) {
      return new Response(parsed.error.issues[0].message, { status: 400 });
    }

    const course = await db.course.update({
      where: { id: courseId, instructorId: userId },
      data: { ...parsed.data, levelId: parsed.data.levelId || null },
    });

    return NextResponse.json(course, { status: 200 });
  } catch (err) {
    console.error(["courseId_PATCH", err]);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const DELETE = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();
    const { courseId } = params;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const course = await db.course.findUnique({
      where: { id: courseId, instructorId: userId},
      include: {
        sections: {
          include: {
            muxData: true,
          }
        },
        _count: { select: { purchases: true } },
      }
    });

    if (!course) {
      return new NextResponse("Course not found", { status: 404 });
    }

    if (course._count.purchases > 0) {
      return new NextResponse("Students have bought this course, so it can't be deleted. Contact an admin.", { status: 400 });
    }

    for (const section of course.sections) {
      if (section.muxData?.assetId) {
        await deleteVideo(section.id);
      }
    }

    await db.course.delete({
      where: { id: courseId, instructorId: userId },
    });

    return new NextResponse("Course Deleted", { status: 200 });
  } catch (err) {
    console.error(["courseId_DELETE", err]);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
};
