import type { Prisma } from "@prisma/client";
import Page from "@/components/layout/Page";
import RowAction from "@/components/admin/RowAction";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { db } from "@/lib/db";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { requirePage } from "@/lib/roles";

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["open", "Waiting"], ["done", "Answered"], ["all", "All"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Waiting longest"], ["newest", "Newest"]] },
];

const MessagesPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("messages:manage");
  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["open", "done", "all"]);
  const where: Prisma.ContactWhereInput = {
    ...(status === "all" ? {} : { handledAt: status === "open" ? null : { not: null } }),
    ...(search.q ? { OR: [{ name: contains(search.q) }, { email: contains(search.q) }, { message: contains(search.q) }] } : {}),
  };
  const list = paginate(await db.contact.count({ where }), search.page);
  const messages = await db.contact.findMany({
    where,
    orderBy: [{ createdAt: pick(search.sort, ["oldest", "newest"]) === "newest" ? "desc" : "asc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
  });

  return (
    <Page title={<>Messages ({list.total})</>} description={<>Sent from the contact page. They&apos;re deleted after a year.</>}>
      <ListControls search={search} filters={filters} searchLabel="Search messages" />
      {messages.length === 0 && <p className="note">No messages here.</p>}
      {messages.map((message) => (
        <article key={message.id} className="border rounded-md p-4 space-y-3">
          <div>
            <p className="font-semibold">{message.name}</p>
            <p className="text-sm text-muted-foreground break-all">
              {message.createdAt.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" })} · {message.email}{message.phone && ` · ${message.phone}`}
            </p>
          </div>
          <p className="whitespace-pre-wrap break-words">{message.message}</p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={`mailto:${message.email}?subject=${encodeURIComponent("Your message to F-Shujaa")}`} className="text-sm underline">Reply by email</a>
            <RowAction method="patch" url={`/api/admin/messages/${message.id}`} body={{ isHandled: !message.handledAt }} label={message.handledAt ? "Mark as waiting" : "Mark as answered"} />
            <RowAction method="delete" url={`/api/admin/messages/${message.id}`} label="Delete" question="Delete this message?" />
          </div>
        </article>
      ))}
      <Pagination {...list} search={search} />
    </Page>
  );
};

export default MessagesPage;
