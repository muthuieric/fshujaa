import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** Turns reminders off. Works without signing in, using the private token from the message. */
export async function POST(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("token") || "";
    await db.reminderSettings.updateMany({ where: { token }, data: { email: false, sms: false } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[UNSUBSCRIBE_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
