import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import CourseTabs from "@/components/instructor/CourseTabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { db } from "@/lib/db";

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["all", "All"], ["published", "Published"], ["draft", "Draft"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Oldest"], ["newest", "Newest"], ["title", "Title"]] },
];

const CourseAssignmentsPage = async (props: { params: Promise<{ courseId: string }>; searchParams: SearchParams }) => {
  const [{ courseId }, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: {
      id: true,
    },
  });
  if (!course) return redirect("/instructor/courses");

  const status = pick(search.status, ["all", "published", "draft"]);
  const sort = pick(search.sort, ["oldest", "newest", "title"]);
  const where = {
    courseId: courseId,
    ...(status === "all" ? {} : { isPublished: status === "published" }),
    ...(search.q ? { title: contains(search.q) } : {}),
  };
  const list = paginate(await db.assignment.count({ where }), search.page, 20);
  const assignments = await db.assignment.findMany({
    where,
    orderBy: [sort === "title" ? { title: "asc" } : { createdAt: sort === "newest" ? "desc" : "asc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
    select: { id: true, title: true, isPublished: true, submissions: { where: { status: "SUBMITTED" }, select: { id: true } }, _count: { select: { submissions: true } } },
  });
  const base = `/instructor/courses/${course.id}/assignments`;

  return (
    <div className="px-10 py-6 space-y-6">
      <CourseTabs courseId={course.id} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Assignments</h1>
        <Link href={`${base}/new`}><Button>New assignment</Button></Link>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {assignments.length === 0 && <p className="text-muted-foreground">No assignments yet.</p>}
      {assignments.map((assignment) => (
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
      <Pagination {...list} search={search} />
    </div>
  );
};

export default CourseAssignmentsPage;
