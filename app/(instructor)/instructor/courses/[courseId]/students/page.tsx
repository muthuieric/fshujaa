import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CourseTabs from "@/components/instructor/CourseTabs";
import { db } from "@/lib/db";
import { getUserNames } from "@/lib/users";

const PAGE_SIZE = 50;
const day = (date: Date) => date.toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" });

const StudentsPage = async (props: { params: Promise<{ courseId: string }>; searchParams: Promise<{ page?: string }> }) => {
  const [{ courseId }, { page: pageParam }] = await Promise.all([props.params, props.searchParams]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);

  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: {
      id: true,
      sections: { where: { isPublished: true }, select: { id: true } },
      quizzes: { where: { isPublished: true }, select: { id: true } },
      _count: { select: { enrollments: true } },
      enrollments: { orderBy: { enrolledAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE },
    },
  });
  if (!course) return redirect("/instructor/courses");

  const studentIds = course.enrollments.map((item) => item.studentId);
  const [names, progress, passes, certificates] = await Promise.all([
    getUserNames(studentIds),
    db.progress.findMany({
      where: { studentId: { in: studentIds }, sectionId: { in: course.sections.map((item) => item.id) }, isCompleted: true },
      select: { studentId: true, completedAt: true },
    }),
    db.attempt.findMany({
      where: { studentId: { in: studentIds }, quizId: { in: course.quizzes.map((item) => item.id) }, passed: true },
      distinct: ["studentId", "quizId"],
      select: { studentId: true },
    }),
    db.certificate.findMany({ where: { studentId: { in: studentIds }, courseId }, select: { studentId: true } }),
  ]);
  const pages = Math.ceil(course._count.enrollments / PAGE_SIZE);

  return (
    <div className="px-10 py-6 space-y-6">
      <CourseTabs courseId={course.id} />
      <h1 className="text-xl font-bold">Students ({course._count.enrollments})</h1>
      {course.enrollments.length === 0 ? (
        <p className="text-muted-foreground">Nobody has joined this course yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Joined</th>
                <th className="py-2 pr-4 text-right">Lessons</th>
                <th className="py-2 pr-4 text-right">Quizzes passed</th>
                <th className="py-2 pr-4">Last lesson finished</th>
                <th className="py-2">Certificate</th>
              </tr>
            </thead>
            <tbody>
              {course.enrollments.map((item) => {
                const lessons = progress.filter((row) => row.studentId === item.studentId);
                const latest = lessons.reduce<Date | null>((last, row) => (row.completedAt && (!last || row.completedAt > last) ? row.completedAt : last), null);
                return (
                  <tr key={item.id} className="border-b">
                    <td className="py-2 pr-4 font-medium">{names.get(item.studentId) || "Unknown"}</td>
                    <td className="py-2 pr-4">{day(item.enrolledAt)}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{lessons.length} of {course.sections.length}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{passes.filter((row) => row.studentId === item.studentId).length} of {course.quizzes.length}</td>
                    <td className="py-2 pr-4">{latest ? day(latest) : "Not started"}</td>
                    <td className="py-2">{certificates.some((row) => row.studentId === item.studentId) ? "Earned" : "Not yet"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="flex gap-4 text-sm">
          {page > 1 && <a href={`?page=${page - 1}`} className="underline">Newer</a>}
          <span>Page {page} of {pages}</span>
          {page < pages && <a href={`?page=${page + 1}`} className="underline">Older</a>}
        </nav>
      )}
    </div>
  );
};

export default StudentsPage;
