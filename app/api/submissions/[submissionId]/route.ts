import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailAbout } from "@/lib/eventEmail";
import { createNotification } from "@/lib/notifications";
import { getInstructorId } from "@/lib/roles";
import { gradeSchema } from "@/lib/validation";
import { errorResponse } from "@/lib/api";

export async function PATCH(req: NextRequest, props: { params: Promise<{ submissionId: string }> }) {
  try {
    const { submissionId } = await props.params;
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = gradeSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });

    const submission = await db.submission.findUnique({
      where: { id: submissionId, assignment: { course: { instructorId: userId } } },
      include: { assignment: true },
    });
    if (!submission) return new NextResponse("Submission Not Found", { status: 404 });

    const { assignment } = submission;
    const { status, feedback } = parsed.data;
    const grade = parsed.data.status === "GRADED" ? parsed.data.grade : null;
    if (grade !== null && grade > assignment.points) {
      return new NextResponse(`The most you can give is ${assignment.points}`, { status: 400 });
    }

    await db.submission.update({
      where: { id: submission.id },
      data: { status, grade, feedback: feedback || null, gradedAt: new Date() },
    });
    const event = {
      title: status === "GRADED" ? "Your assignment was graded" : "Your assignment needs changes",
      body: status === "GRADED" ? `${assignment.title}: ${grade} out of ${assignment.points}` : `${assignment.title}: ${feedback}`,
      link: `/courses/${assignment.courseId}/assignments/${assignment.id}`,
    };
    await createNotification({ userId: submission.studentId, type: "ASSIGNMENT_GRADED", ...event });
    emailAbout([submission.studentId], event);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("SUBMISSION_PATCH", err);
  }
}
