import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { requireReady } from "@/lib/accountSetup";
import { handle, refuse } from "@/lib/api";
import { startAttempt } from "@/lib/attempts";
import { db } from "@/lib/db";
import { ensureEnrollment } from "@/lib/learning";
import { limitRequests } from "@/lib/rateLimit";

/** Starts a timed quiz. */
export const POST = (req: NextRequest, props: { params: Promise<{ quizId: string }> }) =>
  handle("QUIZ_START", async () => {
    const { userId } = await auth();
    if (!userId) return refuse("Unauthorized", 401);
    await limitRequests("quiz", userId);
    await requireReady(userId);

    const quiz = await db.quiz.findUnique({ where: { id: (await props.params).quizId, isPublished: true, timeLimit: { not: null } } });
    if (!quiz) return refuse("Quiz Not Found", 404);
    const access = await getCourseWithAccess(userId, quiz.courseId);
    if (!access?.hasAccess) return refuse("Forbidden", 403);
    // Instructors see their own quiz without a clock
    if (access.isInstructor) return NextResponse.json({ ok: true });

    await ensureEnrollment(userId, quiz.courseId);
    await startAttempt(userId, quiz);
    return NextResponse.json({ ok: true });
  });
