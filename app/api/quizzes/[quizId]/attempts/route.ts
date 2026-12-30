import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { saveAttempt } from "@/lib/attempts";
import { db } from "@/lib/db";
import { ensureEnrollment, issueCertificateIfEligible } from "@/lib/learning";
import { answersSchema, DEFAULT_PASS_SCORE, gradeQuiz } from "@/lib/quiz";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

export async function POST(req: NextRequest, props: { params: Promise<{ quizId: string }> }) {
  const params = await props.params;
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await limitRequests("quiz", userId);
    await requireReady(userId);

    const quiz = await db.quiz.findUnique({
      where: { id: params.quizId, isPublished: true },
      include: { questions: true },
    });
    if (!quiz) return new NextResponse("Quiz Not Found", { status: 404 });

    const access = await getCourseWithAccess(userId, quiz.courseId);
    if (!access?.hasAccess) return new NextResponse("Forbidden", { status: 403 });

    const parsed = answersSchema.safeParse((await req.json())?.answers);
    if (!parsed.success) return new NextResponse("Invalid answers", { status: 400 });
    // When the clock runs out, whatever has been answered is handed in
    if (!quiz.timeLimit && quiz.questions.some((question) => !parsed.data[question.id]?.length)) {
      return new NextResponse("Answer every question", { status: 400 });
    }

    const result = gradeQuiz(quiz.questions, parsed.data, quiz.passScore ?? DEFAULT_PASS_SCORE);

    // Instructors can try their own quiz without it being recorded
    if (!access.isInstructor) {
      await ensureEnrollment(userId, quiz.courseId);
      await saveAttempt(userId, quiz, { answers: parsed.data, score: result.score, passed: result.passed });
    }

    const certificate = result.passed ? await issueCertificateIfEligible(userId, quiz.courseId) : null;

    return NextResponse.json({
      ...result,
      total: quiz.questions.length,
      certificateNo: certificate?.certificateNo ?? null,
    });
  } catch (err) {
    return errorResponse("QUIZ_ATTEMPTS_POST", err);
  }
}
