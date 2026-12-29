import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { asUser } from "@/lib/asUser";
import { z } from "zod";
import { errorResponse } from "@/lib/api";

/** The notifications to mark as read. Leave it out to mark them all. */
const schema = z.object({ ids: z.array(z.string()).max(100).optional().catch([]) });

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const notifications = await asUser(userId, (tx) =>
      tx.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50 })
    );
    return NextResponse.json(notifications);
  } catch (err) {
    return errorResponse("NOTIFICATIONS_GET", err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { ids } = schema.parse(await req.json().catch(() => ({})));
    await asUser(userId, (tx) =>
      tx.notification.updateMany({ where: { userId, readAt: null, ...(ids ? { id: { in: ids } } : {}) }, data: { readAt: new Date() } })
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("NOTIFICATIONS_PATCH", err);
  }
}
