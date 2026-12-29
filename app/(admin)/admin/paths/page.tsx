import type { Prisma } from "@prisma/client";
import Link from "next/link";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";

const filters: ListFilter[] = [
  { name: "status", label: "Status", options: [["all", "All"], ["published", "Published"], ["draft", "Draft"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Newest"], ["title", "Title"]] },
];

const AdminPathsPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("paths:manage");
  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["all", "published", "draft"]);
  const where: Prisma.LearningPathWhereInput = {
    ...(status === "all" ? {} : { isPublished: status === "published" }),
    ...(search.q ? { title: contains(search.q) } : {}),
  };
  const list = paginate(await db.learningPath.count({ where }), search.page);
  const paths = await db.learningPath.findMany({
    where,
    orderBy: [pick(search.sort, ["newest", "title"]) === "title" ? { title: "asc" } : { createdAt: "desc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
    include: { _count: { select: { courses: true } } },
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center gap-3">
        <h1 className="text-2xl font-bold">Learning paths ({list.total})</h1>
        <Link href="/admin/paths/new"><Button>New path</Button></Link>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {paths.length === 0 && <p className="text-muted-foreground">No paths here. A path puts courses in order, so students know what to learn next.</p>}
      {paths.map((path) => (
        <Link key={path.id} href={`/admin/paths/${path.id}`} className="flex justify-between items-center gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]">
          <span className="font-semibold">{path.title}</span>
          <span className="flex items-center gap-3 text-sm text-muted-foreground">
            Courses: {path._count.courses} <Badge variant="outline">{path.isPublished ? "Published" : "Draft"}</Badge>
          </span>
        </Link>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AdminPathsPage;
