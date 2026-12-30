import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

const DAY = 24 * 60 * 60 * 1000;
/** Days are counted in Kenyan time, as whole days since 1970. */
const toDay = (date: Date) => Math.floor((date.getTime() + 3 * 60 * 60 * 1000) / DAY);

/** Days in a row with some learning. Today isn't over, so a streak still counts if it reached yesterday. */
export function getStreaks(dates: Date[], now = new Date()) {
  const days = Array.from(new Set(dates.map(toDay))).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  days.forEach((day, index) => {
    run = index > 0 && day === days[index - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  const isActive = days.length > 0 && toDay(now) - days[days.length - 1] <= 1;
  return { current: isActive ? run : 0, best };
}

type Totals = { lessons: number; quizzes: number; hasFullMarks: boolean; certificates: number; bestStreak: number };

const badges: { name: string; isEarned: (totals: Totals) => boolean }[] = [
  { name: "First lesson", isEarned: (t) => t.lessons >= 1 },
  { name: "10 lessons", isEarned: (t) => t.lessons >= 10 },
  { name: "50 lessons", isEarned: (t) => t.lessons >= 50 },
  { name: "First quiz passed", isEarned: (t) => t.quizzes >= 1 },
  { name: "Full marks", isEarned: (t) => t.hasFullMarks },
  { name: "7 days in a row", isEarned: (t) => t.bestStreak >= 7 },
  { name: "First certificate", isEarned: (t) => t.certificates >= 1 },
  { name: "3 certificates", isEarned: (t) => t.certificates >= 3 },
];

export const getPoints = (totals: Totals) => totals.lessons * 10 + totals.quizzes * 20 + totals.certificates * 100;
export const getBadges = (totals: Totals) => badges.map(({ name, isEarned }) => ({ name, isEarned: isEarned(totals) }));

/** Worked out from what the student has done, so points can't drift or be edited. */
export async function getAchievements(studentId: string, client: Prisma.TransactionClient = db) {
  const [lessons, attempts, certificates] = await Promise.all([
    client.progress.findMany({ where: { studentId, isCompleted: true }, select: { completedAt: true } }),
    client.attempt.findMany({ where: { studentId, submittedAt: { not: null } }, select: { quizId: true, passed: true, score: true, submittedAt: true } }),
    client.certificate.count({ where: { studentId } }),
  ]);
  const dates = [...lessons.map((item) => item.completedAt), ...attempts.map((item) => item.submittedAt)].filter((date) => date !== null);
  const streaks = getStreaks(dates);
  const totals = {
    lessons: lessons.length,
    quizzes: new Set(attempts.filter((item) => item.passed).map((item) => item.quizId)).size,
    hasFullMarks: attempts.some((item) => item.score === 100),
    certificates,
    bestStreak: streaks.best,
  };
  return { streak: streaks.current, points: getPoints(totals), badges: getBadges(totals) };
}
