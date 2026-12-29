import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getLanguage } from "@/lib/i18n/server";
import { toKenyanMobile } from "@/lib/phone";

const schema = z.object({ email: z.boolean(), sms: z.boolean(), phone: z.string().max(30) });

export async function PUT(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid request", { status: 400 });

    const phone = parsed.data.phone.trim() ? toKenyanMobile(parsed.data.phone) : null;
    if ((parsed.data.phone.trim() || parsed.data.sms) && !phone) {
      return new NextResponse("Enter a Kenyan mobile number, like 0712 345 678", { status: 400 });
    }

    const data = { email: parsed.data.email, sms: parsed.data.sms, phone, language: await getLanguage() };
    await db.reminderSettings.upsert({ where: { userId }, update: data, create: { userId, ...data } });
    return NextResponse.json({ phone });
  } catch (err) {
    console.log("[REMINDER_SETTINGS_PUT]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
