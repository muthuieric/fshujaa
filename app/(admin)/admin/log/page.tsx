import type { Prisma } from "@prisma/client";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { auditActions } from "@/lib/audit";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const filters: ListFilter[] = [
  { name: "action", label: "Action", options: [["", "All"], ...Object.entries(auditActions)] },
  { name: "sort", label: "Sort by", options: [["newest", "Newest"], ["oldest", "Oldest"]] },
];

const AuditLogPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("log:view");
  const search = await readSearch(props.searchParams);
  const action = pick(search.action, ["", ...Object.keys(auditActions)]);
  const where: Prisma.AuditLogWhereInput = { ...(action ? { action } : {}), ...(search.q ? { detail: contains(search.q) } : {}) };
  const list = paginate(await db.auditLog.count({ where }), search.page, 50);
  const entries = await db.auditLog.findMany({
    where,
    orderBy: [{ createdAt: pick(search.sort, ["newest", "oldest"]) === "oldest" ? "asc" : "desc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
  });
  const names = await getUserNames(entries.map((entry) => entry.actorId));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Activity log</h1>
      <ListControls search={search} filters={filters} searchLabel="Search details" />
      {entries.length === 0 ? (
        <p className="text-muted-foreground">Nothing here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left"><th className="py-2 pr-4">When</th><th className="py-2 pr-4">Who</th><th className="py-2 pr-4">What</th><th className="py-2">Details</th></tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b align-top">
                  <td className="py-2 pr-4 whitespace-nowrap">{entry.createdAt.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" })}</td>
                  <td className="py-2 pr-4 font-medium">{names.get(entry.actorId) || "Former member"}</td>
                  <td className="py-2 pr-4">{auditActions[entry.action as keyof typeof auditActions] || entry.action}</td>
                  <td className="py-2 break-words">{entry.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default AuditLogPage;
