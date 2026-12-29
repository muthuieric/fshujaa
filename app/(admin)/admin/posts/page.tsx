import type { Prisma } from "@prisma/client";
import ReportActions from "@/components/admin/ReportActions";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { db } from "@/lib/db";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const filters: ListFilter[] = [
  { name: "status", label: "Status", options: [["open", "Open"], ["settled", "Settled"]] },
  { name: "type", label: "Type", options: [["all", "All"], ["discussion", "Discussions"], ["review", "Reviews"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Waiting longest"], ["newest", "Newest"]] },
];

const AdminPostsPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("posts:moderate");
  const search = await readSearch(props.searchParams);
  const type = pick(search.type, ["all", "discussion", "review"]);
  const isOpen = pick(search.status, ["open", "settled"]) === "open";
  const where: Prisma.ReportWhereInput = {
    resolvedAt: isOpen ? null : { not: null },
    ...(type === "discussion" ? { discussionId: { not: null } } : {}),
    ...(type === "review" ? { reviewId: { not: null } } : {}),
  };

  const list = paginate(await db.report.count({ where }), search.page);
  const reports = await db.report.findMany({
    where,
    orderBy: [{ createdAt: pick(search.sort, ["oldest", "newest"]) === "newest" ? "desc" : "asc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
    include: {
      discussion: { select: { body: true, title: true, authorId: true, course: { select: { title: true } } } },
      review: { select: { comment: true, studentId: true, isVisible: true, course: { select: { title: true } } } },
    },
  });
  const names = await getUserNames(reports.flatMap((report) => report.discussion?.authorId ?? report.review?.studentId ?? []));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Reported posts ({list.total})</h1>
      <ListControls search={search} filters={filters} />
      {reports.length === 0 && <p className="text-muted-foreground">Nothing here.</p>}
      {reports.map((report) => (
        <div key={report.id} className="border rounded-lg p-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            {names.get(report.discussion?.authorId ?? report.review?.studentId ?? "") || "Unknown"} · {report.review ? "Review of" : "Discussion in"}{" "}
            {(report.discussion ?? report.review)?.course.title}
          </p>
          <p className="whitespace-pre-wrap">{report.discussion ? [report.discussion.title, report.discussion.body].filter(Boolean).join("\n") : report.review?.comment}</p>
          <p className="text-sm"><span className="font-medium">Why it was reported:</span> {report.reason}</p>
          {isOpen ? <ReportActions reportId={report.id} /> : <p className="text-sm font-medium">{report.review?.isVisible === false ? "Removed" : "Kept"}</p>}
        </div>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AdminPostsPage;
