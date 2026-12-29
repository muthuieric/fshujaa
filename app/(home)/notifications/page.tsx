import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";

export default async function NotificationsPage() {
  const { userId } = auth();
  if (!userId) return redirect("/sign-in");

  let notifications: any[] = [];
  let dbError = false;
  try {
    notifications = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch (err) {
    console.log("[NotificationsPage]", err);
    dbError = true;
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-4">
      <h1 className="text-2xl font-bold">Notifications</h1>
      {dbError && <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">Notifications are unavailable because the database is unreachable or not synced. Check your database connection and run Prisma migrations/push.</p>}
      {!dbError && notifications.length === 0 && <p className="text-muted-foreground">No notifications yet.</p>}
      <div className="space-y-2">
        {notifications.map((n) => (
          <div key={n.id} className={`border rounded p-3 ${n.readAt ? "opacity-70" : "bg-[#FFF8EB]"}`}>
            <div className="flex justify-between gap-2">
              <p className="font-medium">{n.title}</p>
              <span className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-sm mt-1">{n.body}</p>
            {n.link && <Link href={n.link} className="text-sm text-shujaa underline mt-1 inline-block">Open</Link>}
          </div>
        ))}
      </div>
    </div>
  );
}
