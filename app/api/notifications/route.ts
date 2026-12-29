import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const notifications = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json(notifications);
  } catch (err) {
    console.log("[NOTIFICATIONS_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const body = await req.json().catch(() => ({}));
    const id = body?.id as string | undefined;
    if (id) {
      await db.notification.updateMany({ where: { id, userId }, data: { readAt: new Date() } });
    } else {
      await db.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[NOTIFICATIONS_PATCH]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
