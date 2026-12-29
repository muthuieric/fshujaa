import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { MarkAllRead, MarkRead } from "@/components/layout/MarkRead";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["all", "All"], ["unread", "Unread"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Newest"], ["oldest", "Oldest"]] },
];

export default async function NotificationsPage(props: { searchParams: SearchParams }) {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const [t, search] = await Promise.all([getT(), readSearch(props.searchParams)]);
  const where = { userId, ...(pick(search.status, ["all", "unread"]) === "unread" ? { readAt: null } : {}) };

  const { notifications, unread, ...list } = await asUser(userId, async (tx) => {
    const list = paginate(await tx.notification.count({ where }), search.page);
    const unread = await tx.notification.count({ where: { userId, readAt: null } });
    const notifications = await tx.notification.findMany({
      where,
      orderBy: [{ createdAt: pick(search.sort, ["newest", "oldest"]) === "oldest" ? "asc" : "desc" }, { id: "asc" }],
      skip: list.skip,
      take: list.take,
    });
    return { notifications, unread, ...list };
  });

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h1 className="text-2xl font-bold">{t("Notifications")}</h1>
        {unread > 0 && <MarkAllRead />}
      </div>
      <MarkRead ids={notifications.filter((item) => !item.readAt).map((item) => item.id)} />
      <ListControls search={search} filters={filters} />
      {notifications.length === 0 && <p className="text-muted-foreground">{t("No notifications yet.")}</p>}
      <div className="space-y-2">
        {notifications.map((n) => (
          <div key={n.id} className={`border rounded p-3 ${n.readAt ? "opacity-70" : "bg-[#FFF8EB]"}`}>
            <div className="flex justify-between gap-2">
              <p className="font-medium">{t(n.title)}</p>
              <span className="text-xs text-muted-foreground">{n.createdAt.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" })}</span>
            </div>
            <p className="text-sm mt-1">{n.body}</p>
            {n.link && <Link href={n.link} className="text-sm text-shujaa underline mt-1 inline-block">{t("Open")}</Link>}
          </div>
        ))}
      </div>
      <Pagination {...list} search={search} />
    </div>
  );
}
