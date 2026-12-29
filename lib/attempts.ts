import type { Prisma } from "@prisma/client";
import { HttpError } from "@/lib/api";
import { db } from "@/lib/db";

/** Extra seconds for answers sent right at the end over a slow connection. */
export const GRACE_SECONDS = 30;

type QuizRules = { id: string; timeLimit: number | null; maxAttempts: number | null };

/** Seconds left in an attempt, never below zero. */
export const secondsLeft = (startedAt: Date, timeLimit: number, now = new Date()) =>
  Math.max(0, Math.round((startedAt.getTime() + timeLimit * 60_000 - now.getTime()) / 1000));

const openAttempt = (tx: Prisma.TransactionClient, studentId: string, quiz: QuizRules, grace: number) =>
  tx.attempt.findFirst({
    where: { quizId: quiz.id, studentId, submittedAt: null, startedAt: { gt: new Date(Date.now() - (quiz.timeLimit! * 60 + grace) * 1000) } },
    orderBy: { startedAt: "desc" },
  });

/** One request at a time for each student and quiz, so opening two tabs can't give extra attempts. */
function oneAtATime<T>(studentId: string, quizId: string, action: (tx: Prisma.TransactionClient) => Promise<T>) {
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`${studentId} ${quizId}`}, 0))`;
    return action(tx);
  });
}

async function checkAttemptsLeft(tx: Prisma.TransactionClient, studentId: string, quiz: QuizRules) {
  if (quiz.maxAttempts && (await tx.attempt.count({ where: { quizId: quiz.id, studentId } })) >= quiz.maxAttempts) {
    throw new HttpError(400, "You've used all your attempts");
  }
}

/** Starts the clock on a timed quiz, or carries on with the attempt that's already running. */
export const startAttempt = (studentId: string, quiz: QuizRules) =>
  oneAtATime(studentId, quiz.id, async (tx) => {
    if (await openAttempt(tx, studentId, quiz, 0)) return;
    await checkAttemptsLeft(tx, studentId, quiz);
    await tx.attempt.create({ data: { quizId: quiz.id, studentId, answers: {} } });
  });

/** Records a result, if the student still had time and an attempt left. */
export const saveAttempt = (studentId: string, quiz: QuizRules, result: { answers: Prisma.InputJsonValue; score: number; passed: boolean }) =>
  oneAtATime(studentId, quiz.id, async (tx) => {
    const data = { ...result, submittedAt: new Date() };
    if (quiz.timeLimit) {
      const attempt = await openAttempt(tx, studentId, quiz, GRACE_SECONDS);
      if (!attempt) throw new HttpError(400, "Time's up, so this attempt wasn't handed in");
      await tx.attempt.update({ where: { id: attempt.id }, data });
      return;
    }
    await checkAttemptsLeft(tx, studentId, quiz);
    await tx.attempt.create({ data: { ...data, quizId: quiz.id, studentId } });
  });
