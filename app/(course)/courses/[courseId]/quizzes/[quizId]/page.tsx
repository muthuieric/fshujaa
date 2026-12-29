import { getT } from "@/lib/i18n/server";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import QuizPlayer from "@/components/quizzes/QuizPlayer";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { secondsLeft } from "@/lib/attempts";
import { shuffled } from "@/lib/shuffle";
import { asOptions, DEFAULT_PASS_SCORE } from "@/lib/quiz";

const QuizPage = async (props: { params: Promise<{ courseId: string; quizId: string }> }) => {
  const params = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect(`/sign-in?redirect_url=${encodeURIComponent(`/courses/${params.courseId}/quizzes/${params.quizId}`)}`);
  const t = await getT();

  // Never load correctAnswer here: what this page selects can reach the browser
  const quiz = await db.quiz.findUnique({
    where: { id: params.quizId, courseId: params.courseId, isPublished: true, course: { isPublished: true } },
    select: {
      id: true,
      title: true,
      description: true,
      passScore: true,
      timeLimit: true,
      maxAttempts: true,
      shuffle: true,
      course: { select: { id: true, instructorId: true, price: true } },
      questions: {
        orderBy: { position: "asc" },
        select: { id: true, prompt: true, type: true, options: true },
      },
      attempts: { where: { studentId: userId, submittedAt: { not: null } }, orderBy: { score: "desc" }, take: 1, select: { score: true } },
      _count: { select: { attempts: { where: { studentId: userId, passed: true } } } },
    },
  });

  const overview = `/courses/${params.courseId}/overview`;
  if (!quiz) return redirect(overview);
  const { hasAccess, isInstructor } = await getCourseAccess(userId, quiz.course);
  if (!hasAccess) return redirect(overview);

  const [used, open] = await Promise.all([
    db.attempt.count({ where: { quizId: quiz.id, studentId: userId } }),
    quiz.timeLimit ? db.attempt.findFirst({ where: { quizId: quiz.id, studentId: userId, submittedAt: null }, orderBy: { startedAt: "desc" }, select: { startedAt: true } }) : null,
  ]);
  const isTimed = !!quiz.timeLimit && !isInstructor;
  const left = isTimed && open ? secondsLeft(open.startedAt, quiz.timeLimit!) : 0;
  const isRunning = left > 0;
  const attemptsLeft = quiz.maxAttempts && !isInstructor ? Math.max(0, quiz.maxAttempts - used) : null;
  const mix = <T,>(items: T[]) => (quiz.shuffle ? shuffled(items) : items);
  // Timed questions reach the browser only once the clock is running
  const questions = isTimed && !isRunning ? [] : mix(quiz.questions);

  return (
    <div className="px-6 py-4 max-w-3xl flex flex-col gap-5">
      <Link href={overview} className="text-sm underline md:hidden">{t("Back to course")}</Link>
      <div>
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
        {quiz.description && <p className="mt-1 whitespace-pre-wrap">{quiz.description}</p>}
        <p className="mt-2 text-sm text-muted-foreground">
          {t("Pass mark: {score}%.", { score: quiz.passScore ?? DEFAULT_PASS_SCORE })}
          {quiz.timeLimit && ` ${t("Time limit: {count} minutes.", { count: quiz.timeLimit })}`}
          {` ${quiz.maxAttempts ? t("Attempts allowed: {count}.", { count: quiz.maxAttempts }) : t("You can retake the quiz.")}`}
          {quiz.attempts[0] && ` ${t("Your best score: {score}%.", { score: quiz.attempts[0].score ?? 0 })}`}
        </p>
        {quiz._count.attempts > 0 && <p className="mt-1 text-sm font-medium text-green-700">{t("You passed this quiz.")}</p>}
      </div>
      <QuizPlayer
        quizId={quiz.id}
        timer={isTimed ? { secondsLeft: isRunning ? left : null, minutes: quiz.timeLimit!, attempt: used } : null}
        attemptsLeft={attemptsLeft}
        questions={questions.map((question) => ({
          id: question.id,
          prompt: question.prompt,
          isMulti: question.type === "MULTI_SELECT",
          // Answers are sent as the option's original position, whatever order it's shown in
          options: mix(asOptions(question.options).map((text, value) => ({ text, value }))),
        }))}
      />
    </div>
  );
};

export default QuizPage;
