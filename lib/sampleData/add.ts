import type { PrismaClient } from "@prisma/client";
import { createJoinCode } from "@/lib/groups";
import { quizSchema, toQuestionRows } from "@/lib/quiz";
import { sampleCourses, samplePath, type SampleCourse } from "@/lib/sampleData/courses";

const DAY = 24 * 60 * 60 * 1000;
const ids = { live: "sample-live", group: "sample-group", hello: "sample-hello", submission: "sample-submission", notification: "sample-notification" };
const SAMPLE_EMAIL = "sample@example.com";

/** 10:00 in Kenya on the first Saturday at least two days away. */
function nextSaturday(now: Date) {
  const date = new Date(now.getTime() + 2 * DAY);
  date.setUTCDate(date.getUTCDate() + ((6 - date.getUTCDay() + 7) % 7));
  date.setUTCHours(7, 0, 0, 0);
  return date;
}

export async function addCourse(db: PrismaClient, instructorId: string, { course, lessons, quiz, assignment }: SampleCourse) {
  if (await db.course.findUnique({ where: { id: course.id }, select: { id: true } })) return;
  const [subCategory, level] = await Promise.all([
    db.subCategory.findFirst({ where: { name: course.subCategory, category: { name: course.category } } }),
    db.level.findUnique({ where: { name: course.level } }),
  ]);
  if (!subCategory || !level) throw new Error(`"${course.title}" needs the category "${course.category}" and the level "${course.level}"`);

  await db.course.create({
    data: {
      id: course.id,
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      imageUrl: `/covers/${course.id}.jpg`,
      price: 0,
      instructorId,
      categoryId: subCategory.categoryId,
      subCategoryId: subCategory.id,
      levelId: level.id,
      isPublished: true,
      reviewStatus: "APPROVED",
      sections: {
        create: lessons.map(({ title, html, practice, titleSw, htmlSw }, position) => ({
          title, description: html, practiceCode: practice, titleSw, descriptionSw: htmlSw, position, isPublished: true,
        })),
      },
      quizzes: {
        create: { title: quiz.title, description: quiz.description, passScore: quiz.passScore, isPublished: true, questions: { create: toQuestionRows(quizSchema.parse(quiz).questions) } },
      },
      ...(assignment ? { assignments: { create: { ...assignment, isPublished: true } } } : {}),
    },
  });
}

/**
 * Fills the site with free courses, and gives the admin something to see on their own pages.
 * Safe to repeat: whatever is already there stays as it is. It never invents students, reviews, payments or certificates.
 */
export async function addSampleData(db: PrismaClient, adminId: string) {
  for (const item of sampleCourses) await addCourse(db, adminId, item);

  const now = new Date();
  const web = "first-web-page";
  const basics = "sample-computer-basics";
  const safety = "sample-online-safety";

  await db.learningPath.upsert({
    where: { id: samplePath.id },
    update: {},
    create: {
      id: samplePath.id, title: samplePath.title, description: samplePath.description, isPublished: true,
      courses: { create: samplePath.courseIds.map((courseId, position) => ({ courseId, position })) },
    },
  });

  await db.announcement.createMany({
    data: [
      { id: "sample-announcement-1", courseId: web, authorId: adminId, title: "Welcome! Start here", body: "Begin with lesson 1 and run the code in the Practice box. Change something small, then run it again. That's how you learn this." },
      { id: "sample-announcement-2", courseId: safety, authorId: adminId, title: "Two lessons in Kiswahili", body: "Lessons 1 and 2 are also in Kiswahili. Choose Kiswahili at the top of the page to read them." },
    ],
    skipDuplicates: true,
  });
  await db.discussion.createMany({
    data: [{ id: ids.hello, courseId: web, authorId: adminId, isPinned: true, title: "What do you want to build?", body: "Tell us what you'd like your first web page to be about. A shop, a team, your family? Please don't share phone numbers or addresses." }],
    skipDuplicates: true,
  });
  await db.liveClass.createMany({
    data: [{ id: ids.live, courseId: web, title: "Sample live class (not a real meeting)", startsAt: nextSaturday(now), durationMinutes: 45, joinUrl: "https://meet.google.com/" }],
    skipDuplicates: true,
  });

  // The admin's own pages
  await db.enrollment.createMany({ data: [web, basics].map((courseId) => ({ studentId: adminId, courseId })), skipDuplicates: true });
  await db.savedCourse.createMany({ data: [{ studentId: adminId, courseId: "sample-poster-design" }], skipDuplicates: true });
  const lessons = await db.section.findMany({ where: { courseId: web }, orderBy: { position: "asc" }, take: 3, select: { id: true } });
  await db.progress.createMany({
    data: lessons.map(({ id }, index) => {
      const day = new Date(now.getTime() - (lessons.length - 1 - index) * DAY);
      return { studentId: adminId, sectionId: id, isCompleted: true, completedAt: day, openedAt: day };
    }),
    skipDuplicates: true,
  });
  if (lessons[0]) await db.lessonNote.createMany({ data: [{ studentId: adminId, sectionId: lessons[0].id, body: "Sample note: a closing tag has a slash, like </h1>." }], skipDuplicates: true });

  const assignment = await db.assignment.findFirst({ where: { courseId: basics }, select: { id: true } });
  if (assignment) {
    await db.submission.createMany({
      data: [{ id: ids.submission, assignmentId: assignment.id, studentId: adminId, content: "This is sample work from your own account, so you can try marking.\n\nSubject: Application for the shop assistant job\n\nDear Ms Wambui,\nI'm applying for the shop assistant job. I've helped in my aunt's shop for two years and I'm good with customers. My CV is attached.\nKind regards,\nSample Student" }],
      skipDuplicates: true,
    });
  }

  await db.group.upsert({
    where: { id: ids.group },
    update: {},
    create: {
      id: ids.group, name: "Sample group: Saturday class", leaderId: adminId, joinCode: createJoinCode(),
      courses: { create: [web, basics].map((courseId) => ({ courseId })) },
      members: { create: { studentId: adminId } },
    },
  });
  await db.notification.createMany({
    data: [{ id: ids.notification, userId: adminId, type: "COURSE_UPDATE", title: "Your site has sample data", body: "The free sample courses are live. You can remove the sample data under Admin, Courses.", link: "/admin/courses?status=live" }],
    skipDuplicates: true,
  });
  if ((await db.contact.count({ where: { email: SAMPLE_EMAIL } })) === 0) {
    await db.contact.create({ data: { name: "Sample message", email: SAMPLE_EMAIL, message: "This is a sample message. Real ones arrive here when someone uses the Contact us page." } });
  }
}

const courseIds = sampleCourses.map((item) => item.course.id);

export async function getSampleStatus(db: PrismaClient) {
  const [courses, group] = await Promise.all([db.course.count({ where: { id: { in: courseIds } } }), db.group.count({ where: { id: ids.group } })]);
  return { isComplete: courses === courseIds.length && group > 0, isThere: courses + group > 0 };
}

/** Courses that someone else has joined stay, so no student loses their work. Returns how many stayed. */
export async function removeSampleData(db: PrismaClient, adminId: string) {
  const joined = await db.enrollment.findMany({ where: { courseId: { in: courseIds }, studentId: { not: adminId } }, distinct: ["courseId"], select: { courseId: true } });
  const kept = joined.map((item) => item.courseId);
  const mine = { studentId: adminId };
  await db.$transaction([
    db.course.deleteMany({ where: { id: { in: courseIds, notIn: kept } } }),
    db.liveClass.deleteMany({ where: { id: ids.live } }),
    db.submission.deleteMany({ where: { id: ids.submission } }),
    db.group.deleteMany({ where: { id: ids.group } }),
    db.notification.deleteMany({ where: { id: ids.notification } }),
    db.contact.deleteMany({ where: { email: SAMPLE_EMAIL } }),
    db.lessonNote.deleteMany({ where: { ...mine, section: { courseId: { in: kept } }, body: { startsWith: "Sample note:" } } }),
    db.progress.deleteMany({ where: { ...mine, section: { courseId: { in: kept } } } }),
    db.enrollment.deleteMany({ where: { ...mine, courseId: { in: kept } } }),
    ...(kept.length === 0 ? [db.learningPath.deleteMany({ where: { id: samplePath.id } })] : []),
  ]);
  return kept.length;
}
