import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { asUser } from "@/lib/asUser";
import { getLanguage } from "@/lib/i18n/server";
import { toKenyanMobile } from "@/lib/phone";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";

const schema = z.object({ email: z.boolean(), events: z.boolean().optional(), sms: z.boolean(), phone: z.string().max(30) });

export async function PUT(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await requireReady(userId);

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid request", { status: 400 });

    const phone = parsed.data.phone.trim() ? toKenyanMobile(parsed.data.phone) : null;
    if ((parsed.data.phone.trim() || parsed.data.sms) && !phone) {
      return new NextResponse("Enter a Kenyan mobile number, like 0712 345 678", { status: 400 });
    }

    const data = { email: parsed.data.email, events: parsed.data.events, sms: parsed.data.sms, phone, language: await getLanguage() };
    await asUser(userId, (tx) => tx.reminderSettings.upsert({ where: { userId }, update: data, create: { userId, ...data } }));
    return NextResponse.json({ phone });
  } catch (err) {
    return errorResponse("REMINDER_SETTINGS_PUT", err);
  }
}
