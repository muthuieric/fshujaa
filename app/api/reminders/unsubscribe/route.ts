import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/api";

/** Turns off reminders, or emails about events with kind=events. Works without signing in, using the private token from the message. */
export async function POST(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("token") || "";
    await db.reminderSettings.updateMany({ where: { token }, data: req.nextUrl.searchParams.get("kind") === "events" ? { events: false } : { email: false, sms: false } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("UNSUBSCRIBE_POST", err);
  }
}
