import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CourseTabs from "@/components/instructor/CourseTabs";
import { db } from "@/lib/db";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import type { Prisma } from "@prisma/client";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { getUserNames, searchUsers } from "@/lib/users";

const PAGE_SIZE = 50;
const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["all", "All"], ["active", "Still learning"], ["finished", "Finished"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Joined last"], ["oldest", "Joined first"]] },
];
const day = (date: Date) => date.toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" });

const StudentsPage = async (props: { params: Promise<{ courseId: string }>; searchParams: SearchParams }) => {
  const [{ courseId }, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: {
      id: true,
      sections: { where: { isPublished: true }, select: { id: true } },
      quizzes: { where: { isPublished: true }, select: { id: true } },
      assignments: { where: { isPublished: true }, select: { id: true } },
    },
  });
  if (!course) return redirect("/instructor/courses");

  const status = pick(search.status, ["all", "active", "finished"]);
  const where: Prisma.EnrollmentWhereInput = {
    courseId,
    ...(status === "all" ? {} : { completedAt: status === "finished" ? { not: null } : null }),
  };
  if (search.q) {
    // Names are kept by Clerk, so look those up first
    const everyone = await db.enrollment.findMany({ where: { courseId }, select: { studentId: true } });
    where.studentId = { in: await searchUsers(everyone.map((item) => item.studentId), search.q) };
  }
  const list = paginate(await db.enrollment.count({ where }), search.page, PAGE_SIZE);
  const enrollments = await db.enrollment.findMany({
    where,
    orderBy: [{ enrolledAt: pick(search.sort, ["newest", "oldest"]) === "oldest" ? "asc" : "desc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
  });

  const studentIds = enrollments.map((item) => item.studentId);
  const [names, progress, passes, graded, certificates] = await Promise.all([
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
    db.submission.findMany({
      where: { studentId: { in: studentIds }, assignmentId: { in: course.assignments.map((item) => item.id) }, status: "GRADED" },
      select: { studentId: true },
    }),
    db.certificate.findMany({ where: { studentId: { in: studentIds }, courseId }, select: { studentId: true } }),
  ]);

  return (
    <div className="px-10 py-6 space-y-6">
      <CourseTabs courseId={course.id} />
      <h1 className="text-xl font-bold">Students ({list.total})</h1>
      <ListControls search={search} filters={filters} searchLabel="Search names" />
      {enrollments.length === 0 ? (
        <p className="text-muted-foreground">No students here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Joined</th>
                <th className="py-2 pr-4 text-right">Lessons</th>
                <th className="py-2 pr-4 text-right">Quizzes passed</th>
                <th className="py-2 pr-4 text-right">Assignments passed</th>
                <th className="py-2 pr-4">Last lesson finished</th>
                <th className="py-2">Certificate</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((item) => {
                const lessons = progress.filter((row) => row.studentId === item.studentId);
                const latest = lessons.reduce<Date | null>((last, row) => (row.completedAt && (!last || row.completedAt > last) ? row.completedAt : last), null);
                return (
                  <tr key={item.id} className="border-b">
                    <td className="py-2 pr-4 font-medium">{names.get(item.studentId) || "Unknown"}</td>
                    <td className="py-2 pr-4">{day(item.enrolledAt)}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{lessons.length} of {course.sections.length}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{passes.filter((row) => row.studentId === item.studentId).length} of {course.quizzes.length}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{graded.filter((row) => row.studentId === item.studentId).length} of {course.assignments.length}</td>
                    <td className="py-2 pr-4">{latest ? day(latest) : "Not started"}</td>
                    <td className="py-2">{certificates.some((row) => row.studentId === item.studentId) ? "Earned" : "Not yet"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default StudentsPage;
