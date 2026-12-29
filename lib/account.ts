import { del, list } from "@vercel/blob";
import { db } from "@/lib/db";
import { deleteLocalFolder, usesLocalFiles } from "@/lib/localFiles";

/** Everything stored about one person, for them to download. */
export async function exportAccount(userId: string) {
  const course = { select: { title: true } };
  const [enrollments, progress, quizAttempts, submissions, certificates, reviews, discussions, payments, notifications, reminders, instructor, notes, savedCourses, groups, skillsProfile] =
    await Promise.all([
      db.enrollment.findMany({ where: { studentId: userId }, select: { enrolledAt: true, completedAt: true, course } }),
      db.progress.findMany({ where: { studentId: userId }, select: { isCompleted: true, completedAt: true, section: { select: { title: true, course } } } }),
      db.attempt.findMany({ where: { studentId: userId }, select: { score: true, passed: true, submittedAt: true, answers: true, quiz: { select: { title: true } } } }),
      db.submission.findMany({
        where: { studentId: userId },
        select: { content: true, fileUrl: true, status: true, grade: true, feedback: true, submittedAt: true, assignment: { select: { title: true } } },
      }),
      db.certificate.findMany({ where: { studentId: userId }, select: { certificateNo: true, studentName: true, courseTitle: true, issuedAt: true } }),
      db.review.findMany({ where: { studentId: userId }, select: { rating: true, comment: true, createdAt: true, course } }),
      db.discussion.findMany({ where: { authorId: userId }, select: { title: true, body: true, createdAt: true, course } }),
      db.payment.findMany({ where: { studentId: userId }, select: { reference: true, amount: true, currency: true, status: true, paidAt: true, courseTitle: true } }),
      db.notification.findMany({ where: { userId }, select: { title: true, body: true, createdAt: true } }),
      db.reminderSettings.findUnique({ where: { userId }, select: { email: true, sms: true, phone: true, language: true, lastSentAt: true } }),
      db.instructor.findUnique({ where: { userId }, select: { name: true, email: true, bio: true, status: true } }),
      db.lessonNote.findMany({ where: { studentId: userId }, select: { body: true, updatedAt: true, section: { select: { title: true, course } } } }),
      db.savedCourse.findMany({ where: { studentId: userId }, select: { createdAt: true, course } }),
      db.groupMember.findMany({ where: { studentId: userId }, select: { joinedAt: true, group: { select: { name: true } } } }),
      db.skillsProfile.findUnique({ where: { userId }, select: { slug: true, name: true, headline: true, portfolioUrl: true, isPublic: true } }),
    ]);

  return {
    exportedAt: new Date(),
    enrollments,
    progress,
    quizAttempts,
    submissions,
    certificates,
    reviews,
    discussions,
    // Amounts are in cents: 10000 is KES 100
    payments,
    notifications,
    reminders,
    instructorApplication: instructor,
    notes,
    savedCourses,
    groups,
    skillsProfile,
  };
}

async function deleteSubmittedFiles(userId: string) {
  if (usesLocalFiles()) return deleteLocalFolder(`submissions/${userId}`);

  let cursor: string | undefined;
  do {
    const page = await list({ prefix: `submissions/${userId}/`, cursor });
    if (page.blobs.length > 0) await del(page.blobs.map((blob) => blob.url));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
}

/** Erases a student's data. Payment records stay, without a name, because they prove a transaction happened. */
export async function eraseAccount(userId: string) {
  await deleteSubmittedFiles(userId);

  await db.$transaction([
    // Keeps threads that other people replied to, but empties this person's message
    db.discussion.updateMany({
      where: { authorId: userId, replies: { some: { authorId: { not: userId } } } },
      data: { authorId: "deleted", title: null, body: "[Deleted]" },
    }),
    db.discussion.deleteMany({ where: { authorId: userId } }),
    db.report.deleteMany({ where: { reporterId: userId } }),
    db.review.deleteMany({ where: { studentId: userId } }),
    db.submission.deleteMany({ where: { studentId: userId } }),
    db.attempt.deleteMany({ where: { studentId: userId } }),
    db.progress.deleteMany({ where: { studentId: userId } }),
    db.certificate.deleteMany({ where: { studentId: userId } }),
    db.enrollment.deleteMany({ where: { studentId: userId } }),
    db.purchase.deleteMany({ where: { customerId: userId } }),
    db.notification.deleteMany({ where: { userId } }),
    db.reminderSettings.deleteMany({ where: { userId } }),
    db.aiUsage.deleteMany({ where: { userId } }),
    db.instructor.deleteMany({ where: { userId } }),
    db.lessonNote.deleteMany({ where: { studentId: userId } }),
    db.savedCourse.deleteMany({ where: { studentId: userId } }),
    db.groupMember.deleteMany({ where: { studentId: userId } }),
    db.group.deleteMany({ where: { leaderId: userId } }),
    db.skillsProfile.deleteMany({ where: { userId } }),
  ]);
}
