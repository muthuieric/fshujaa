import { db } from "@/lib/db";

/** Lessons finished and in total, per course, for one student. */
export async function getCourseProgress(studentId: string | null, courseIds: string[]) {
  const [sections, certificates] = await Promise.all([
    db.section.findMany({
      where: { courseId: { in: courseIds }, isPublished: true },
      select: { courseId: true, progress: { where: { studentId: studentId || "", isCompleted: true }, select: { id: true } } },
    }),
    studentId ? db.certificate.findMany({ where: { studentId, courseId: { in: courseIds } }, select: { courseId: true } }) : [],
  ]);
  return new Map(
    courseIds.map((courseId) => {
      const lessons = sections.filter((section) => section.courseId === courseId);
      return [courseId, {
        total: lessons.length,
        done: lessons.filter((section) => section.progress.length > 0).length,
        isFinished: certificates.some((item) => item.courseId === courseId),
      }] as const;
    })
  );
}
