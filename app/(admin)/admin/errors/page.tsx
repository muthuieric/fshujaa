import ListControls from "@/components/custom/ListControls";
import Page from "@/components/layout/Page";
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
    <Page title={<>Errors ({list.total})</>} description="Unexpected failures from the last 30 days. Search for the reference someone gives you.">
      <ListControls search={search} searchLabel="Search references and errors" />
      {errors.length === 0 && <p className="note">Nothing has failed.</p>}
      {errors.map((error) => (
        <div key={error.id} className="border rounded-md p-4 text-sm space-y-1">
          <p className="text-muted-foreground">
            {error.createdAt.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "medium", timeZone: "Africa/Nairobi" })} · {error.source} · Reference {error.id.replace(/-\w{4}$/, "")}
          </p>
          <p className="font-mono break-words">{error.message}</p>
        </div>
      ))}
      <Pagination {...list} search={search} />
    </Page>
  );
};

export default ErrorsPage;
