import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { ensureEnrollment } from "@/lib/learning";
import { submissionSchema } from "@/lib/validation";
import { asUser } from "@/lib/asUser";
import { errorResponse, HttpError } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await limitRequests("submission", userId);
    await requireReady(userId);

    const parsed = submissionSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });
    const { assignmentId, content, fileUrl } = parsed.data;
    if (fileUrl && !fileUrl.startsWith(`/api/files/submissions/${userId}/`)) {
      return new NextResponse("Upload the file here first", { status: 400 });
    }

    const assignment = await db.assignment.findUnique({ where: { id: assignmentId, isPublished: true } });
    if (!assignment) return new NextResponse("Assignment Not Found", { status: 404 });

    const access = await getCourseWithAccess(userId, assignment.courseId);
    if (!access?.hasAccess || access.isInstructor) return new NextResponse("Forbidden", { status: 403 });

    await ensureEnrollment(userId, assignment.courseId);
    const key = { assignmentId_studentId: { assignmentId, studentId: userId } };
    const data = { content: content || null, fileUrl: fileUrl || null, status: "SUBMITTED" as const, submittedAt: new Date() };

    // The database also refuses to change graded work, or to let a student set a grade
    const submission = await asUser(userId, async (tx) => {
      const existing = await tx.submission.findUnique({ where: key, select: { status: true } });
      if (existing?.status === "GRADED") throw new HttpError(400, "This work has already been graded");
      return existing
        ? tx.submission.update({ where: key, data, select: { id: true } })
        : tx.submission.create({ data: { ...data, assignmentId, studentId: userId }, select: { id: true } });
    });
    return NextResponse.json({ id: submission.id });
  } catch (err) {
    return errorResponse("SUBMISSIONS_POST", err);
  }
}
