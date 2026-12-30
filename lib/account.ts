import { del, list } from "@vercel/blob";
import { asUser } from "@/lib/asUser";
import { db } from "@/lib/db";
import { deleteLocalFolder, usesLocalFiles } from "@/lib/localFiles";

/** Everything stored about one person, for them to download. The database only hands over their own rows. */
export async function exportAccount(userId: string) {
  const own = { where: { studentId: userId } };
  const data = await asUser(userId, async (tx) => ({
    enrollments: await tx.enrollment.findMany({ ...own, select: { courseId: true, enrolledAt: true, completedAt: true } }),
    progress: await tx.progress.findMany({ ...own, select: { sectionId: true, isCompleted: true, completedAt: true, openedAt: true, videoSeconds: true } }),
    quizAttempts: await tx.attempt.findMany({ ...own, select: { quizId: true, score: true, passed: true, submittedAt: true, answers: true } }),
    submissions: await tx.submission.findMany({
      ...own,
      select: { assignmentId: true, content: true, fileUrl: true, status: true, grade: true, feedback: true, submittedAt: true },
    }),
    certificates: await tx.certificate.findMany({ ...own, select: { certificateNo: true, studentName: true, courseTitle: true, issuedAt: true } }),
    reviews: await tx.review.findMany({ ...own, select: { courseId: true, rating: true, comment: true, createdAt: true } }),
    discussions: await tx.discussion.findMany({ where: { authorId: userId }, select: { courseId: true, title: true, body: true, createdAt: true } }),
    accountSetup: await tx.accountSetup.findUnique({
      where: { userId },
      select: { isAdult: true, guardianName: true, guardianContact: true, agreedAt: true, createdAt: true },
    }),
    // Amounts are in cents: 10000 is KES 100
    payments: await tx.payment.findMany({ ...own, select: { reference: true, amount: true, currency: true, status: true, paidAt: true, courseTitle: true } }),
    notifications: await tx.notification.findMany({ where: { userId }, select: { title: true, body: true, createdAt: true } }),
    reminders: await tx.reminderSettings.findUnique({ where: { userId }, select: { email: true, sms: true, phone: true, language: true, lastSentAt: true } }),
    instructorApplication: await tx.instructor.findUnique({ where: { userId }, select: { name: true, email: true, bio: true, status: true } }),
    notes: await tx.lessonNote.findMany({ ...own, select: { sectionId: true, body: true, updatedAt: true } }),
    savedCourses: await tx.savedCourse.findMany({ ...own, select: { courseId: true, createdAt: true } }),
    groups: await tx.groupMember.findMany({ ...own, select: { joinedAt: true, group: { select: { name: true } } } }),
    skillsProfile: await tx.skillsProfile.findUnique({ where: { userId }, select: { slug: true, name: true, headline: true, portfolioUrl: true, isPublic: true } }),
  }));

  // Titles, so the file makes sense to its reader. These aren't personal, and may be of courses since unpublished
  const title = { id: true, title: true };
  const ids = (rows: string[]) => ({ id: { in: Array.from(new Set(rows)) } });
  const [courses, sections, quizzes, assignments] = await Promise.all([
    db.course.findMany({
      where: ids([...data.enrollments, ...data.reviews, ...data.discussions, ...data.savedCourses].map((row) => row.courseId)),
      select: title,
    }),
    db.section.findMany({ where: ids([...data.progress, ...data.notes].map((row) => row.sectionId)), select: title }),
    db.quiz.findMany({ where: ids(data.quizAttempts.map((row) => row.quizId)), select: title }),
    db.assignment.findMany({ where: ids(data.submissions.map((row) => row.assignmentId)), select: title }),
  ]);

  const name = (rows: { id: string; title: string }[], id: string) => rows.find((row) => row.id === id)?.title ?? null;
  const course = <T extends { courseId: string }>({ courseId, ...row }: T) => ({ course: name(courses, courseId), ...row });
  const lesson = <T extends { sectionId: string }>({ sectionId, ...row }: T) => ({ lesson: name(sections, sectionId), ...row });

  return {
    exportedAt: new Date(),
    ...data,
    enrollments: data.enrollments.map(course),
    reviews: data.reviews.map(course),
    discussions: data.discussions.map(course),
    savedCourses: data.savedCourses.map(course),
    progress: data.progress.map(lesson),
    notes: data.notes.map(lesson),
    quizAttempts: data.quizAttempts.map(({ quizId, ...row }) => ({ quiz: name(quizzes, quizId), ...row })),
    submissions: data.submissions.map(({ assignmentId, ...row }) => ({ assignment: name(assignments, assignmentId), ...row })),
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
    db.accountSetup.deleteMany({ where: { userId } }),
    db.staffMember.deleteMany({ where: { userId } }),
  ]);
}
