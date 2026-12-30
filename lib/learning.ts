import { randomBytes } from "crypto";
import { clerkClient } from "@clerk/nextjs/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";

export async function getCourseCompletion(studentId: string, courseId: string) {
  const sections = await db.section.findMany({
    where: { courseId, isPublished: true },
    select: { id: true },
  });
  const total = sections.length;
  if (total === 0) return { total: 0, completed: 0, percent: 0, isComplete: false };
  const completed = await db.progress.count({
    where: { studentId, sectionId: { in: sections.map((s) => s.id) }, isCompleted: true },
  });
  const percent = Math.round((completed / total) * 100);
  return { total, completed, percent, isComplete: completed === total };
}

export async function ensureEnrollment(studentId: string, courseId: string) {
  return db.enrollment.upsert({
    where: { studentId_courseId: { studentId, courseId } },
    // They're active again, so reminders can start over later
    update: { remindersSent: 0 },
    create: { studentId, courseId },
  });
}

export async function hasPassedAllQuizzes(studentId: string, courseId: string) {
  const remaining = await db.quiz.count({
    where: { courseId, isPublished: true, attempts: { none: { studentId, passed: true } } },
  });
  return remaining === 0;
}

/** Work below the pass mark is sent back, so graded work has always passed. */
export async function hasPassedAllAssignments(studentId: string, courseId: string) {
  const remaining = await db.assignment.count({
    where: { courseId, isPublished: true, submissions: { none: { studentId, status: "GRADED" } } },
  });
  return remaining === 0;
}

async function getDisplayName(userId: string) {
  const user = await (await clerkClient()).users.getUser(userId).catch(() => null);
  return user?.fullName || user?.username || null;
}

export async function issueCertificateIfEligible(studentId: string, courseId: string) {
  const access = await getCourseWithAccess(studentId, courseId);
  if (!access || !access.hasAccess || access.isInstructor) return null;

  const completion = await getCourseCompletion(studentId, courseId);
  if (!completion.isComplete) return null;
  if (!(await hasPassedAllQuizzes(studentId, courseId)) || !(await hasPassedAllAssignments(studentId, courseId))) return null;

  await db.enrollment.updateMany({
    where: { studentId, courseId, completedAt: null },
    data: { completedAt: new Date() },
  });

  const existing = await db.certificate.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (existing) return existing;

  const certificateNo = `FS-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
  const [studentName, instructorName] = await Promise.all([
    getDisplayName(studentId),
    getDisplayName(access.course.instructorId),
  ]);

  // Two requests can finish a course at once, so skip the insert if one already won
  const { count } = await db.certificate.createMany({
    data: [{
      studentId,
      courseId,
      certificateNo,
      studentName: studentName || "F-Shujaa Student",
      courseTitle: access.course.title,
      instructorName,
      verificationUrl: `/certificates/verify/${certificateNo}`,
    }],
    skipDuplicates: true,
  });
  const cert = await db.certificate.findUniqueOrThrow({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (count === 0) return cert;

  await createNotification({
    userId: studentId,
    type: "CERTIFICATE_ISSUED",
    title: "Certificate issued",
    body: "You completed the course and earned a certificate.",
    link: `/certificates/verify/${certificateNo}`,
    metadata: { courseId, certificateId: cert.id },
  });

  return cert;
}
