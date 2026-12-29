import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { asUser } from "@/lib/asUser";
import { errorResponse } from "@/lib/api";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ count: 0 });
    return NextResponse.json({ count: await asUser(userId, (tx) => tx.notification.count({ where: { userId, readAt: null } })) });
  } catch (err) {
    return errorResponse("UNREAD_GET", err);
  }
}
