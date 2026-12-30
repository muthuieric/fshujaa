import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailAbout } from "@/lib/eventEmail";
import { issueCertificateIfEligible } from "@/lib/learning";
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
    const { feedback } = parsed.data;
    const grade = parsed.data.status === "GRADED" ? parsed.data.grade : null;
    if (grade !== null && grade > assignment.points) {
      return new NextResponse(`The most you can give is ${assignment.points}`, { status: 400 });
    }

    // Below the pass mark, the work goes back so the student can improve it
    const isPassed = grade !== null && grade * 100 >= assignment.passScore * assignment.points;
    const status = isPassed ? "GRADED" : "RETURNED";
    if (!isPassed && !feedback) {
      return new NextResponse("That's below the pass mark. Say what needs to change, so they can hand it in again.", { status: 400 });
    }

    await db.submission.update({
      where: { id: submission.id },
      data: { status, grade, feedback: feedback || null, gradedAt: new Date() },
    });
    const hadCertificate = (await db.certificate.count({ where: { studentId: submission.studentId, courseId: assignment.courseId } })) > 0;
    const certificate = isPassed ? await issueCertificateIfEligible(submission.studentId, assignment.courseId) : null;

    const score = grade === null ? "" : `${grade} out of ${assignment.points}`;
    const event = {
      title: isPassed ? "Your assignment was graded" : "Your assignment needs changes",
      body: `${assignment.title}: ${[score, isPassed ? "" : feedback].filter(Boolean).join(". ")}`,
      link: `/courses/${assignment.courseId}/assignments/${assignment.id}`,
    };
    await createNotification({ userId: submission.studentId, type: "ASSIGNMENT_GRADED", ...event });
    // Often the last step of a course, and the student isn't here to see it
    emailAbout(
      [submission.studentId],
      certificate && !hadCertificate
        ? { title: "You earned a certificate", body: `${event.body}\n${certificate.courseTitle}`, link: `/certificates/verify/${certificate.certificateNo}` }
        : event
    );
    return NextResponse.json({ status });
  } catch (err) {
    return errorResponse("SUBMISSION_PATCH", err);
  }
}
