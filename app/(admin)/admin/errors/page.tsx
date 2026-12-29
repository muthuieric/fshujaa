import ListControls from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { db } from "@/lib/db";
import { contains, paginate, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";

const ErrorsPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("errors:view");
  const search = await readSearch(props.searchParams);
  const where = search.q ? { OR: [{ id: contains(search.q) }, { source: contains(search.q) }, { message: contains(search.q) }] } : {};
  const list = paginate(await db.errorLog.count({ where }), search.page, 50);
  const errors = await db.errorLog.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip: list.skip, take: list.take });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Errors ({list.total})</h1>
        <p className="text-sm text-muted-foreground mt-1">Unexpected failures from the last 30 days. Search for the reference someone gives you.</p>
      </div>
      <ListControls search={search} searchLabel="Search references and errors" />
      {errors.length === 0 && <p className="text-muted-foreground">Nothing has failed.</p>}
      {errors.map((error) => (
        <div key={error.id} className="border rounded-lg p-4 text-sm space-y-1">
          <p className="text-muted-foreground">
            {error.createdAt.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "medium", timeZone: "Africa/Nairobi" })} · {error.source} · Reference {error.id.replace(/-\w{4}$/, "")}
          </p>
          <p className="font-mono break-words">{error.message}</p>
        </div>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default ErrorsPage;
