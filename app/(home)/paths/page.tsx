import Link from "next/link";
import Page from "@/components/layout/Page";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

const filters: ListFilter[] = [{ name: "sort", label: "Sort by", options: [["oldest", "Suggested"], ["newest", "Newest"], ["title", "Title"]] }];

const PathsPage = async (props: { searchParams: SearchParams }) => {
  const [t, search] = await Promise.all([getT(), readSearch(props.searchParams)]);
  const sort = pick(search.sort, ["oldest", "newest", "title"]);
  const where = { isPublished: true, courses: { some: { course: { isPublished: true } } }, ...(search.q ? { title: contains(search.q) } : {}) };
  const list = paginate(await db.learningPath.count({ where }), search.page, 12);
  const paths = await db.learningPath.findMany({
    where,
    orderBy: [sort === "title" ? { title: "asc" } : { createdAt: sort === "newest" ? "desc" : "asc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
    include: { _count: { select: { courses: { where: { course: { isPublished: true } } } } } },
  });

  return (
    <Page title={t("Learning paths")} description={t("Courses in the right order, from the first lesson to a new skill.")}>
      <ListControls search={search} filters={filters} searchLabel="Search paths" />
      {paths.length === 0 && <p className="note">{t("No learning paths yet.")}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        {paths.map((path) => (
          <Link key={path.id} href={`/paths/${path.id}`} className="border rounded-md p-5 space-y-2 hover:bg-wall">
            <h2 className="text-lg font-bold">{path.title}</h2>
            <p className="text-sm line-clamp-3">{path.description}</p>
            <p className="text-sm text-muted-foreground">{t("Courses: {count}", { count: path._count.courses })}</p>
          </Link>
        ))}
      </div>
      <Pagination {...list} search={search} />
    </Page>
  );
};

export default PathsPage;
