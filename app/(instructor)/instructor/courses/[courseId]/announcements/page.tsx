import type { Prisma } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AnnouncementForm from "@/components/instructor/AnnouncementForm";
import CourseTabs from "@/components/instructor/CourseTabs";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { db } from "@/lib/db";

const filters: ListFilter[] = [{ name: "sort", label: "Sort by", options: [["newest", "Newest"], ["oldest", "Oldest"]] }];

const AnnouncementsPage = async (props: { params: Promise<{ courseId: string }>; searchParams: SearchParams }) => {
  const [{ courseId }, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: { id: true, _count: { select: { enrollments: true } } },
  });
  if (!course) return redirect("/instructor/courses");

  const where: Prisma.AnnouncementWhereInput = {
    courseId: courseId,
    ...(search.q ? { OR: [{ title: contains(search.q) }, { body: contains(search.q) }] } : {}),
  };
  const list = paginate(await db.announcement.count({ where }), search.page, 10);
  const announcements = await db.announcement.findMany({
    where,
    orderBy: [{ createdAt: pick(search.sort, ["newest", "oldest"]) === "oldest" ? "asc" : "desc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
  });

  return (
    <div className="px-10 py-6 space-y-6 max-w-4xl">
      <CourseTabs courseId={course.id} />
      <h1 className="text-xl font-bold">Announcements</h1>
      <AnnouncementForm courseId={course.id} studentCount={course._count.enrollments} />
      <ListControls search={search} filters={filters} searchLabel="Search announcements" />
      {announcements.map((item) => (
        <article key={item.id} className="border rounded-lg p-4">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="text-sm text-muted-foreground">{item.createdAt.toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" })}</p>
          <p className="mt-2 text-sm whitespace-pre-wrap">{item.body}</p>
        </article>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AnnouncementsPage;
