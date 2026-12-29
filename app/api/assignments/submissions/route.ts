import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { assignmentId, content, fileUrl } = await req.json();
    if (!assignmentId) return new NextResponse("Missing assignmentId", { status: 400 });
    const assignment = await db.assignment.findUnique({ where: { id: assignmentId, isPublished: true } });
    if (!assignment) return new NextResponse("Assignment not found", { status: 404 });
    if (!(await getCourseWithAccess(userId, assignment.courseId))?.hasAccess) return new NextResponse("Forbidden", { status: 403 });
    const submission = await db.submission.upsert({
      where: { assignmentId_studentId: { assignmentId, studentId: userId } },
      update: { content: content || null, fileUrl: fileUrl || null, status: "SUBMITTED", submittedAt: new Date() },
      create: { assignmentId, studentId: userId, content: content || null, fileUrl: fileUrl || null },
    });
    return NextResponse.json(submission);
  } catch (err) {
    console.log("[SUBMISSIONS_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
