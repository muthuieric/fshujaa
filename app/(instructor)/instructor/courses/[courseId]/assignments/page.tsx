import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import CourseTabs from "@/components/instructor/CourseTabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";

const CourseAssignmentsPage = async (props: { params: Promise<{ courseId: string }> }) => {
  const { courseId } = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: {
      id: true,
      assignments: {
        orderBy: { createdAt: "asc" },
        select: { id: true, title: true, isPublished: true, submissions: { where: { status: "SUBMITTED" }, select: { id: true } }, _count: { select: { submissions: true } } },
      },
    },
  });
  if (!course) return redirect("/instructor/courses");
  const base = `/instructor/courses/${course.id}/assignments`;

  return (
    <div className="px-10 py-6 space-y-6">
      <CourseTabs courseId={course.id} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Assignments</h1>
        <Link href={`${base}/new`}><Button>New assignment</Button></Link>
      </div>
      {course.assignments.length === 0 && <p className="text-muted-foreground">No assignments yet.</p>}
      {course.assignments.map((assignment) => (
        <Link key={assignment.id} href={`${base}/${assignment.id}`} className="flex flex-wrap items-center justify-between gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]">
          <div>
            <p className="font-semibold">{assignment.title}</p>
            <p className="text-sm text-muted-foreground">
              To grade: {assignment.submissions.length} · Handed in: {assignment._count.submissions}
            </p>
          </div>
          <Badge variant={assignment.isPublished ? "default" : "outline"}>{assignment.isPublished ? "Published" : "Draft"}</Badge>
        </Link>
      ))}
    </div>
  );
};

export default CourseAssignmentsPage;
