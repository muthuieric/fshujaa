import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const sectionId = searchParams.get("sectionId");
    if (!courseId) return new NextResponse("Missing courseId", { status: 400 });

    const access = await getCourseWithAccess(userId, courseId);
    if (!access?.hasAccess) return new NextResponse("Forbidden", { status: 403 });

    const assignments = await db.assignment.findMany({
      where: { courseId, sectionId: sectionId || undefined, isPublished: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(assignments);
  } catch (err) {
    console.log("[ASSIGNMENTS_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { courseId, sectionId, title, description, dueAt, points } = await req.json();
    if (!courseId || !title) return new NextResponse("Missing fields", { status: 400 });
    const course = await db.course.findUnique({ where: { id: courseId, instructorId: userId } });
    if (!course) return new NextResponse("Forbidden", { status: 403 });
    const assignment = await db.assignment.create({
      data: {
        courseId, sectionId: sectionId || null, title, description: description || null,
        dueAt: dueAt ? new Date(dueAt) : null, points: points || 100,
      },
    });
    return NextResponse.json(assignment);
  } catch (err) {
    console.log("[ASSIGNMENTS_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
