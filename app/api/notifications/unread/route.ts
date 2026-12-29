import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ count: 0 });
    return NextResponse.json({ count: await db.notification.count({ where: { userId, readAt: null } }) });
  } catch (err) {
    console.log("[UNREAD_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
