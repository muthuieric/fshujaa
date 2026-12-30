/** Checks PostgreSQL's row-level security itself. Needs a migrated database: npm run test:db */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { asUser } from "@/lib/asUser";
import { db } from "@/lib/db";

const run = randomUUID().slice(0, 8);
const [ann, ben, teacher] = ["ann", "ben", "teacher"].map((name) => `${name}-${run}`);
const course = `course-${run}`;
const locked = `locked-${run}`;
const refused = (action: Promise<unknown>) => assert.rejects(action, /permission denied|row-level security|42501/i);
let assignmentId = "";
let categoryId = "";

before(async () => {
  const category = await db.category.create({ data: { name: `Test ${run}`, subCategories: { create: { name: "x" } } }, include: { subCategories: true } });
  categoryId = category.id;
  const base = { instructorId: teacher, categoryId, subCategoryId: category.subCategories[0].id };
  await db.course.create({
    data: {
      ...base, id: course, title: "Open", isPublished: true,
      sections: { create: { title: "Lesson", description: "PAID CONTENT", position: 0, isPublished: true } },
      quizzes: { create: { title: "Quiz", isPublished: true, questions: { create: { prompt: "?", options: ["a", "b"], correctAnswer: [1] } } } },
      enrollments: { create: [{ studentId: ann }, { studentId: ben }] },
      certificates: { create: { studentId: ben, certificateNo: `T-${run}`, studentName: "Ben", courseTitle: "Open" } },
      liveClasses: { create: { title: "Live", startsAt: new Date(), durationMinutes: 60, joinUrl: "https://example.com" } },
    },
  });
  await db.course.create({
    data: {
      ...base, id: locked, title: "Draft", isPublished: false,
      liveClasses: { create: { title: "Private", startsAt: new Date(), durationMinutes: 60, joinUrl: "https://example.com/private" } },
    },
  });
  assignmentId = (await db.assignment.create({ data: { courseId: course, title: "Work", isPublished: true } })).id;
  const section = await db.section.findFirstOrThrow({ where: { courseId: course } });
  for (const studentId of [ann, ben]) {
    await db.lessonNote.create({ data: { studentId, sectionId: section.id, body: `note of ${studentId}` } });
    await db.notification.create({ data: { userId: studentId, type: "ANNOUNCEMENT", title: "Hi", body: "x" } });
    await db.payment.create({ data: { studentId, courseId: course, courseTitle: "Open", reference: `${studentId}-ref`, amount: 100, currency: "KES" } });
  }
  await db.accountSetup.createMany({ data: [ann, ben].map((userId) => ({ userId, isAdult: false, guardianName: "G", guardianContact: "0", guardianTokenHash: `hash-${userId}` })) });
  await db.submission.create({ data: { assignmentId, studentId: ben, content: "Ben's work", status: "GRADED", grade: 50 } });
});

after(async () => {
  await db.accountSetup.deleteMany({ where: { userId: { in: [ann, ben] } } });
  await db.payment.deleteMany({ where: { studentId: { in: [ann, ben] } } });
  await db.notification.deleteMany({ where: { userId: { in: [ann, ben] } } });
  await db.certificate.deleteMany({ where: { studentId: ben } });
  await db.course.deleteMany({ where: { id: { in: [course, locked] } } });
  await db.subCategory.deleteMany({ where: { categoryId } });
  await db.category.deleteMany({ where: { id: categoryId } });
  await db.$disconnect();
});

test("a query without any filter still returns only the student's own rows", async () => {
  const rows = await asUser(ann, async (tx) => [
    ...(await tx.lessonNote.findMany()), ...(await tx.enrollment.findMany()), ...(await tx.payment.findMany()), ...(await tx.submission.findMany()), ...(await tx.certificate.findMany()),
  ]);
  assert.equal(rows.length, 3);
  assert.ok(rows.every((row) => row.studentId === ann));
  assert.deepEqual((await asUser(ann, (tx) => tx.notification.findMany())).map((row) => row.userId), [ann]);
});

test("nobody sees anything personal without an identity", async () => {
  assert.equal(await asUser("", (tx) => tx.lessonNote.count()), 0);
  assert.equal(await asUser("' OR 1=1 --", (tx) => tx.lessonNote.count()), 0);
});

test("students can't write to someone else's rows", async () => {
  assert.equal((await asUser(ann, (tx) => tx.lessonNote.updateMany({ data: { body: "hacked" } }))).count, 1);
  assert.equal((await db.lessonNote.findFirstOrThrow({ where: { studentId: ben } })).body, `note of ${ben}`);
  assert.equal((await asUser(ann, (tx) => tx.lessonNote.deleteMany({ where: { studentId: ben } }))).count, 0);
  await refused(asUser(ann, (tx) => tx.savedCourse.create({ data: { studentId: ben, courseId: course } })));
});

test("students can't give themselves grades, progress, access or certificates", async () => {
  await refused(asUser(ben, (tx) => tx.submission.updateMany({ data: { grade: 100 } })));
  assert.equal((await asUser(ben, (tx) => tx.submission.updateMany({ data: { content: "changed after grading" } }))).count, 0);
  await refused(asUser(ann, (tx) => tx.submission.create({ data: { assignmentId, studentId: ann, content: "x", grade: 100 } })));
  await refused(asUser(ann, (tx) => tx.enrollment.create({ data: { studentId: ann, courseId: locked } })));
  await refused(asUser(ann, (tx) => tx.certificate.create({ data: { studentId: ann, courseId: course, certificateNo: `F-${run}`, studentName: "Ann", courseTitle: "Open" } })));
  await refused(asUser(ann, (tx) => tx.payment.updateMany({ data: { status: "SUCCESS" } })));
  await asUser(ann, (tx) => tx.submission.create({ data: { assignmentId, studentId: ann, content: "Ann's work" }, select: { id: true } }));
});

test("lesson content, quiz answers, join codes and staff tables are out of reach", async () => {
  await refused(asUser(ann, (tx) => tx.section.findMany()));
  assert.equal((await asUser(ann, (tx) => tx.section.findMany({ where: { courseId: course }, select: { title: true } }))).length, 1);
  await refused(asUser(ann, (tx) => tx.question.findMany()));
  await refused(asUser(ann, (tx) => tx.group.findMany({ select: { joinCode: true } })));
  await refused(asUser(ann, (tx) => tx.staffMember.findMany()));
  await refused(asUser(ann, (tx) => tx.staffMember.create({ data: { userId: ann, addedBy: ann } })));
  await refused(asUser(ann, (tx) => tx.auditLog.findMany()));
});

test("students can't approve themselves as a guardian or see the private link", async () => {
  assert.deepEqual(await asUser(ann, (tx) => tx.accountSetup.findMany({ select: { userId: true } })), [{ userId: ann }]);
  await refused(asUser(ann, (tx) => tx.accountSetup.findMany({ select: { guardianTokenHash: true } })));
  await refused(asUser(ann, (tx) => tx.accountSetup.updateMany({ data: { agreedAt: new Date() } })));
  await refused(asUser(ann, (tx) => tx.rateLimit.deleteMany()));
});

test("drafts and other courses' live classes stay hidden", async () => {
  assert.equal(await asUser(ann, (tx) => tx.course.count({ where: { id: locked } })), 0);
  assert.equal(await asUser(teacher, (tx) => tx.course.count({ where: { id: locked } })), 1);
  assert.deepEqual((await asUser(ann, (tx) => tx.liveClass.findMany({ where: { courseId: { in: [course, locked] } } }))).map((live) => live.title), ["Live"]);
});

test("one student's identity never carries over to the next request", async () => {
  const seen = await Promise.all(Array.from({ length: 40 }, (_, i) => {
    const id = i % 2 ? ann : ben;
    return asUser(id, async (tx) => (await tx.lessonNote.findMany()).every((note) => note.studentId === id));
  }));
  assert.ok(seen.every(Boolean));
  assert.equal(await db.lessonNote.count({ where: { studentId: { in: [ann, ben] } } }), 2);
  await assert.rejects(asUser(ann, async () => { throw new Error("stop"); }), /stop/);
  assert.equal(await db.lessonNote.count({ where: { studentId: { in: [ann, ben] } } }), 2);
});

test("every table has row-level security switched on", async () => {
  const open = await db.$queryRaw<{ relname: string }[]>`
    SELECT c.relname::text FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = current_schema() AND c.relkind = 'r' AND NOT c.relrowsecurity AND c.relname <> '_prisma_migrations'`;
  assert.deepEqual(open.map((row) => row.relname), []);
});
