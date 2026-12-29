import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { assignmentSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const { courseId, ...body } = await req.json();
    const parsed = assignmentSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });

    const course = await db.course.findUnique({ where: { id: String(courseId), instructorId: userId } });
    if (!course) return new NextResponse("Course Not Found", { status: 404 });

    return NextResponse.json(await db.assignment.create({ data: { ...parsed.data, courseId: course.id } }));
  } catch (err) {
    console.log("[ASSIGNMENTS_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
