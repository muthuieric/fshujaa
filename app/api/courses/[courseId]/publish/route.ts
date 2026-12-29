import { db } from "@/lib/db";
import { getInstructorId, hasPermission } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";

export const POST = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const userId = await getInstructorId();
    const { courseId } = params;

    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const course = await db.course.findUnique({
      where: { id: courseId, instructorId: userId },
      include: {
        sections: {
          include: {
            muxData: true,
          },
        },
      },
    });

    if (!course) {
      return new Response("Course not found", { status: 404 });
    }

    const isPublishedSections = course.sections.some(
      (section) => section.isPublished
    );

    if (
      !course.title ||
      !course.description ||
      !course.categoryId ||
      !course.subCategoryId ||
      !course.levelId ||
      !course.imageUrl ||
      !isPublishedSections
    ) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // New courses wait for a review. Approved ones can be unpublished and republished freely.
    const canPublish = course.reviewStatus === "APPROVED" || (await hasPermission("courses:publish-without-review"));
    const pusblishedCourse = await db.course.update({
      where: { id: courseId, instructorId: userId },
      data: canPublish
        ? { isPublished: true, reviewStatus: "APPROVED" }
        : { reviewStatus: "PENDING", reviewNote: null },
    });

    return NextResponse.json(pusblishedCourse, { status: 200 });
  } catch (err) {
    return errorResponse("courseId_publish_POST", err);
  }
};
