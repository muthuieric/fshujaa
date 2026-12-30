import type { Prisma } from "@prisma/client";
import RowAction from "@/components/admin/RowAction";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["waiting", "Waiting"], ["declined", "Said no"], ["agreed", "Agreed"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Waiting longest"], ["newest", "Newest"]] },
];

const ConsentsPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("consents:manage");
  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["waiting", "declined", "agreed"]);
  const where: Prisma.AccountSetupWhereInput = {
    isAdult: false,
    ...(status === "agreed" ? { agreedAt: { not: null } } : { agreedAt: null, declinedAt: status === "declined" ? { not: null } : null }),
    ...(search.q ? { OR: [{ guardianName: contains(search.q) }, { guardianContact: contains(search.q) }] } : {}),
  };
  const list = paginate(await db.accountSetup.count({ where }), search.page);
  const rows = await db.accountSetup.findMany({
    where,
    orderBy: [{ createdAt: pick(search.sort, ["oldest", "newest"]) === "newest" ? "desc" : "asc" }, { userId: "asc" }],
    skip: list.skip,
    take: list.take,
    select: { userId: true, guardianName: true, guardianContact: true, agreedAt: true, declinedAt: true, confirmedBy: true },
  });
  const names = await getUserNames(rows.map((row) => row.userId));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Parent consent ({list.total})</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Students under 18 can&apos;t start until a parent or guardian agrees. Most answer through the link we send. Confirm it here only if you hold a form they signed.
        </p>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search guardians" />
      {rows.length === 0 && <p className="text-muted-foreground">Nobody here.</p>}
      {rows.map((row) => (
        <div key={row.userId} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4">
          <div>
            <p className="font-semibold">{names.get(row.userId) || "Unknown"}</p>
            <p className="text-sm text-muted-foreground break-all">Guardian: {row.guardianName}, {row.guardianContact}</p>
          </div>
          {row.agreedAt ? (
            <Badge variant="outline">{row.confirmedBy ? "Agreed on paper" : "Agreed online"}</Badge>
          ) : (
            <RowAction method="post" url={`/api/admin/consents/${row.userId}`} label="I have their signed form" question={`Confirm that you hold a form signed by ${row.guardianName}? This is recorded in the activity log.`} />
          )}
        </div>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default ConsentsPage;
