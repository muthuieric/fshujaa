import type { Prisma } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";

const statuses = {
  all: {},
  published: { isPublished: true },
  draft: { isPublished: false, reviewStatus: { in: ["DRAFT", "APPROVED"] } },
  pending: { isPublished: false, reviewStatus: "PENDING" },
  rejected: { isPublished: false, reviewStatus: "REJECTED" },
} satisfies Record<string, Prisma.CourseWhereInput>;

const filters: ListFilter[] = [
  { name: "status", label: "Status", options: [["all", "All"], ["published", "Published"], ["draft", "Not published"], ["pending", "In review"], ["rejected", "Needs changes"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Newest"], ["oldest", "Oldest"], ["title", "Title"], ["students", "Most students"]] },
];

const CoursesPage = async (props: { searchParams: SearchParams }) => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const search = await readSearch(props.searchParams);
  const sort = pick(search.sort, ["newest", "oldest", "title", "students"]);
  const where: Prisma.CourseWhereInput = {
    instructorId: userId,
    ...statuses[pick(search.status, ["all", "published", "draft", "pending", "rejected"])],
    ...(search.q ? { title: contains(search.q) } : {}),
  };
  const orders: Record<typeof sort, Prisma.CourseOrderByWithRelationInput> = {
    newest: { createdAt: "desc" },
    oldest: { createdAt: "asc" },
    title: { title: "asc" },
    students: { enrollments: { _count: "desc" } },
  };

  const list = paginate(await db.course.count({ where }), search.page);
  const courses = await db.course.findMany({
    where,
    orderBy: [orders[sort], { id: "asc" }],
    skip: list.skip,
    take: list.take,
    select: { id: true, title: true, isPublished: true, reviewStatus: true, _count: { select: { enrollments: true } } },
  });

  return (
    <div className="px-6 py-4 space-y-5">
      <Link href="/instructor/create-course" className="inline-block"><Button>Create a Course</Button></Link>
      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {courses.length === 0 && <p className="text-muted-foreground">No courses here.</p>}
      {courses.map((course) => (
        <Link key={course.id} href={`/instructor/courses/${course.id}/basic`} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]">
          <span>
            <span className="block font-semibold">{course.title}</span>
            <span className="block text-sm text-muted-foreground">Students: {course._count.enrollments}</span>
          </span>
          <Badge variant={course.isPublished ? "default" : "outline"}>
            {course.isPublished ? "Published" : { DRAFT: "Draft", PENDING: "In review", APPROVED: "Unpublished", REJECTED: "Needs changes" }[course.reviewStatus]}
          </Badge>
        </Link>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default CoursesPage;
