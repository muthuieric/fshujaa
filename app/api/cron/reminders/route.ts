import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { translate, type Language } from "@/lib/i18n";
import { channels, sendEmail, sendSms } from "@/lib/messaging";
import { siteUrl } from "@/lib/site";
import { assignmentSteps, getNextStep, getStepProgress } from "@/lib/steps";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_PER_RUN = 100;
const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;

/**
 * Reminds students who joined a course but stopped for 3 days or more.
 * At most one message a week, and three in a row without progress.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Tidy up things nobody needs any more
  await Promise.all([
    db.rateLimit.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
    db.errorLog.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 30 * DAY) } } }),
    db.contact.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 365 * DAY) } } }),
  ]);

  const ready = channels();
  const base = siteUrl();
  if ((!ready.email && !ready.sms) || !base) return NextResponse.json({ skipped: "Reminders aren't set up" });

  const due = await db.$queryRaw<{ id: string; studentId: string; courseId: string }[]>`
    SELECT DISTINCT ON (e."studentId") e."id", e."studentId", e."courseId"
    FROM "Enrollment" e
    JOIN "Course" c ON c."id" = e."courseId" AND c."isPublished"
    LEFT JOIN "ReminderSettings" s ON s."userId" = e."studentId"
    WHERE e."completedAt" IS NULL
      AND e."remindersSent" < 3
      AND e."enrolledAt" < (now() AT TIME ZONE 'UTC') - interval '3 days'
      AND (s."userId" IS NULL OR s."email" OR (s."sms" AND s."phone" IS NOT NULL))
      AND (s."lastSentAt" IS NULL OR s."lastSentAt" < (now() AT TIME ZONE 'UTC') - interval '7 days')
      AND NOT EXISTS (
        SELECT 1 FROM "Progress" p
        WHERE p."studentId" = e."studentId" AND p."completedAt" > (now() AT TIME ZONE 'UTC') - interval '3 days'
      )
      AND NOT EXISTS (
        SELECT 1 FROM "Attempt" a
        WHERE a."studentId" = e."studentId" AND a."submittedAt" > (now() AT TIME ZONE 'UTC') - interval '3 days'
      )
      AND NOT EXISTS (
        SELECT 1 FROM "Submission" w
        WHERE w."studentId" = e."studentId" AND w."submittedAt" > (now() AT TIME ZONE 'UTC') - interval '3 days'
      )
    ORDER BY e."studentId", e."enrolledAt" DESC
    LIMIT ${MAX_PER_RUN}`;

  let sent = 0;
  let failed = 0;

  for (const { id, studentId, courseId } of due) {
    // Claim the student first, so a repeated run can't message them twice
    await db.reminderSettings.createMany({ data: [{ userId: studentId }], skipDuplicates: true });
    const { count } = await db.reminderSettings.updateMany({
      where: { userId: studentId, OR: [{ lastSentAt: null }, { lastSentAt: { lt: new Date(Date.now() - WEEK) } }] },
      data: { lastSentAt: new Date() },
    });
    if (count === 0) continue;

    try {
      const [settings, course, user] = await Promise.all([
        db.reminderSettings.findUniqueOrThrow({ where: { userId: studentId } }),
        db.course.findUniqueOrThrow({
          where: { id: courseId },
          select: {
            id: true,
            title: true,
            sections: {
              where: { isPublished: true },
              orderBy: { position: "asc" },
              select: { id: true, title: true, progress: { where: { studentId }, select: { isCompleted: true } } },
            },
            quizzes: {
              where: { isPublished: true },
              orderBy: { createdAt: "asc" },
              select: { id: true, title: true, attempts: { where: { studentId, passed: true }, select: { id: true }, take: 1 } },
            },
            assignments: assignmentSteps(studentId),
          },
        }),
        (await clerkClient()).users.getUser(studentId),
      ]);

      const next = getNextStep(course);
      if (!next) continue;
      const { lessonsLeft, quizzesLeft, assignmentsLeft, assignmentsWaiting } = getStepProgress(course);
      const left = lessonsLeft + quizzesLeft + assignmentsLeft + assignmentsWaiting;

      const language = settings.language as Language;
      const t = (text: string, values?: Record<string, string | number>) => translate(language, text, values);
      const link = `${base}${next.href}`;
      const steps = t(left === 1 ? "You're 1 step away from your certificate in {course}." : "You're {count} steps away from your certificate in {course}.", {
        count: left,
        course: course.title,
      });

      const email = user.primaryEmailAddress?.emailAddress;
      const deliveries: Promise<void>[] = [];
      if (ready.email && settings.email && email) {
        deliveries.push(
          sendEmail({
            to: email,
            subject: t("Continue {course}", { course: course.title }),
            text: `${t("Hello {name},", { name: user.firstName || "" }).replace(" ,", ",")}\n\n${steps}\n${t("Next: {title}", { title: next.title })}\n${link}\n\n${t("This is an automatic reminder from F-Shujaa.")}\n${t("Stop these reminders:")} ${base}/reminders/unsubscribe?token=${settings.token}`,
            unsubscribeUrl: `${base}/api/reminders/unsubscribe?token=${settings.token}`,
            idempotencyKey: `reminder-${id}-${new Date().toISOString().slice(0, 10)}`,
          })
        );
      }
      if (ready.sms && settings.sms && settings.phone) {
        deliveries.push(sendSms(settings.phone, `F-Shujaa: ${steps} ${link} ${t("Stop: {url}", { url: `${base}/settings/reminders` })}`));
      }
      if (deliveries.length === 0) continue;

      const results = await Promise.allSettled(deliveries);
      results.forEach((result) => result.status === "rejected" && console.log("[cron_reminders]", studentId, result.reason));
      if (results.some((result) => result.status === "fulfilled")) {
        await db.enrollment.update({ where: { id }, data: { remindersSent: { increment: 1 } } });
        sent += 1;
      } else {
        failed += 1;
      }
    } catch (err) {
      failed += 1;
      console.log("[cron_reminders]", studentId, err);
    }
  }

  return NextResponse.json({ sent, failed });
}
