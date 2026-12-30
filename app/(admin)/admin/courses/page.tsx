import type { Prisma } from "@prisma/client";
import Page from "@/components/layout/Page";
import Link from "next/link";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import AddStarterCourse from "@/components/admin/AddStarterCourse";
import { course as starterCourse, lessons } from "@/lib/starterCourse/content";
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

  const hasStarter = (await db.course.count({ where: { id: starterCourse.id } })) > 0;

  return (
    <Page title={<>Courses ({list.total})</>}>
      {!hasStarter && (
        <AddStarterCourse
          title={starterCourse.title}
          details={`A free beginner course with ${lessons.length} lessons, a quiz and a project. It goes live straight away with you as its instructor, and you can edit it like any other course.`}
        />
      )}
      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {courses.length === 0 && <p className="note">No courses here.</p>}
      {courses.map((course) => (
        <Link key={course.id} href={`/admin/courses/${course.id}`} className="flex flex-wrap justify-between gap-3 border rounded-md p-4 hover:bg-wall">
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
    </Page>
  );
};

export default AdminCoursesPage;
