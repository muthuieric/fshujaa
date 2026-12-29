import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { resourceSchema } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";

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

    if (!section) {
      return new NextResponse("Section Not Found", { status: 404 });
    }

    const parsed = resourceSchema.safeParse(await req.json());
    if (!parsed.success || !parsed.data.fileUrl.startsWith(`/api/files/resources/${courseId}/`)) {
      return new NextResponse("Invalid file", { status: 400 });
    }
    const { name, fileUrl } = parsed.data;

    const resource = await db.resource.create({
      data: {
        name,
        fileUrl,
        sectionId,
      },
    });

    return NextResponse.json(resource, { status: 200 });
  } catch (err) {
    console.log("[resources_POST", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
};
