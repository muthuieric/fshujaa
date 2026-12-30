import { db } from "@/lib/db";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });

/** Reads a from/to range, both days included, in Kenyan time. Defaults to this year so far. */
export function parseRange(from?: string | null, to?: string | null) {
  const valid = (value?: string | null) => !!value && DAY.test(value) && !Number.isNaN(Date.parse(value));
  const end = valid(to) ? to! : today();
  const start = valid(from) && from! <= end ? from! : `${end.slice(0, 4)}-01-01`;
  return {
    from: start,
    to: end,
    gte: new Date(`${start}T00:00:00+03:00`),
    lt: new Date(new Date(`${end}T00:00:00+03:00`).getTime() + 24 * 60 * 60 * 1000),
  };
}

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** Totals for sponsors and partners. Contains no names or other personal details. */
export async function getImpactReport(range: { gte: Date; lt: Date }) {
  const within = { gte: range.gte, lt: range.lt };

  const [enrollments, lessons, certificates, passedQuizzes, courses] = await Promise.all([
    db.enrollment.findMany({ where: { enrolledAt: within }, select: { studentId: true, courseId: true, completedAt: true } }),
    db.progress.findMany({ where: { isCompleted: true, completedAt: within }, select: { studentId: true } }),
    db.certificate.groupBy({ by: ["courseId"], where: { issuedAt: within }, _count: true }),
    db.attempt.findMany({ where: { passed: true, submittedAt: within }, distinct: ["studentId", "quizId"], select: { id: true } }),
    db.course.findMany({ select: { id: true, title: true, isPublished: true }, orderBy: { title: "asc" } }),
  ]);

  const certificatesByCourse = new Map(certificates.filter((row) => row.courseId).map((row) => [row.courseId, row._count]));
  const rows = courses
    .map((course) => {
      const joined = enrollments.filter((item) => item.courseId === course.id);
      const completed = joined.filter((item) => item.completedAt).length;
      return {
        title: course.title,
        enrollments: joined.length,
        completed,
        completionRate: percent(completed, joined.length),
        certificates: certificatesByCourse.get(course.id) || 0,
      };
    })
    .filter((row) => row.enrollments > 0 || row.certificates > 0);

  const completed = enrollments.filter((item) => item.completedAt).length;
  return {
    totals: {
      newLearners: new Set(enrollments.map((item) => item.studentId)).size,
      activeLearners: new Set(lessons.map((item) => item.studentId)).size,
      enrollments: enrollments.length,
      lessonsCompleted: lessons.length,
      quizzesPassed: passedQuizzes.length,
      certificates: certificates.reduce((sum, row) => sum + row._count, 0),
      completionRate: percent(completed, enrollments.length),
      liveCourses: courses.filter((course) => course.isPublished).length,
    },
    rows,
  };
}
