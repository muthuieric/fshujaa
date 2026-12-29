import type { Prisma } from "@prisma/client";
import Link from "next/link";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const statuses = {
  pending: { reviewStatus: "PENDING" },
  live: { isPublished: true },
  rejected: { reviewStatus: "REJECTED" },
  draft: { reviewStatus: "DRAFT" },
  all: {},
} satisfies Record<string, Prisma.CourseWhereInput>;
const sorts = {
  oldest: { updatedAt: "asc" },
  newest: { updatedAt: "desc" },
  title: { title: "asc" },
} satisfies Record<string, Prisma.CourseOrderByWithRelationInput>;

const filters: ListFilter[] = [
  { name: "status", label: "Status", options: [["pending", "To review"], ["live", "Live"], ["rejected", "Needs changes"], ["draft", "Draft"], ["all", "All"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Waiting longest"], ["newest", "Newest"], ["title", "Title"]] },
];

const AdminCoursesPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("approvals:manage");
  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["pending", "live", "rejected", "draft", "all"]);
  const where: Prisma.CourseWhereInput = { ...statuses[status], ...(search.q ? { title: contains(search.q) } : {}) };

  const list = paginate(await db.course.count({ where }), search.page);
  const courses = await db.course.findMany({
    where,
    orderBy: [sorts[pick(search.sort, ["oldest", "newest", "title"])], { id: "asc" }],
    skip: list.skip,
    take: list.take,
    select: { id: true, title: true, instructorId: true, isPublished: true, reviewStatus: true },
  });
  const names = await getUserNames(courses.map((course) => course.instructorId));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Courses ({list.total})</h1>
      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {courses.length === 0 && <p className="text-muted-foreground">No courses here.</p>}
      {courses.map((course) => (
        <Link key={course.id} href={`/admin/courses/${course.id}`} className="flex flex-wrap justify-between gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]">
          <span>
            <span className="block font-semibold">{course.title}</span>
            <span className="block text-sm text-muted-foreground">{names.get(course.instructorId) || "Unknown"}</span>
          </span>
          <Badge variant="outline" className="self-center">
            {course.isPublished ? "Live" : { DRAFT: "Draft", PENDING: "To review", APPROVED: "Unpublished", REJECTED: "Needs changes" }[course.reviewStatus]}
          </Badge>
        </Link>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AdminCoursesPage;
