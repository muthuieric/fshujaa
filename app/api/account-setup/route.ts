import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createToken, hashToken } from "@/lib/accountSetup";
import { handle, HttpError, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { getLanguage, getT } from "@/lib/i18n/server";
import { channels, sendEmail, sendSms } from "@/lib/messaging";
import { toKenyanMobile } from "@/lib/phone";
import { limitRequests } from "@/lib/rateLimit";
import { siteUrl } from "@/lib/site";

const schema = z.discriminatedUnion("isAdult", [
  z.object({ isAdult: z.literal(true) }),
  z.object({
    isAdult: z.literal(false),
    guardianName: z.string().trim().min(2, "Add your parent or guardian's name").max(120),
    guardianContact: z.string().trim().min(5, "Add their email or phone number").max(200),
  }),
]);

export const POST = (req: NextRequest) =>
  handle("ACCOUNT_SETUP_POST", async () => {
    const user = await currentUser();
    if (!user) return refuse("Unauthorized", 401);
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const existing = await db.accountSetup.findUnique({ where: { userId: user.id } });
    if (existing?.agreedAt) return NextResponse.json({ isReady: true });

    if (parsed.data.isAdult) {
      // Otherwise someone under 18 could go back and pick the other answer
      if (existing) return refuse("You told us you're under 18. Contact us if that was a mistake.", 400);
      await db.accountSetup.create({ data: { userId: user.id, isAdult: true, agreedAt: new Date() } });
      return NextResponse.json({ isReady: true });
    }

    const { guardianName } = parsed.data;
    const contact = parsed.data.guardianContact;
    const isEmail = z.email().safeParse(contact).success;
    const guardianContact = isEmail ? contact.toLowerCase() : toKenyanMobile(contact);
    if (!guardianContact) return refuse("Enter an email address, or a Kenyan mobile number like 0712 345 678", 400);
    if (user.emailAddresses.some((item) => item.emailAddress.toLowerCase() === guardianContact)) {
      return refuse("Use your parent or guardian's contact, not your own", 400);
    }
    await limitRequests("guardian", user.id);

    const token = createToken();
    const details = { guardianName, guardianContact, guardianTokenHash: hashToken(token), declinedAt: null };
    await db.accountSetup.upsert({ where: { userId: user.id }, update: details, create: { userId: user.id, isAdult: false, ...details } });

    const [t, language] = await Promise.all([getT(), getLanguage()]);
    const link = `${siteUrl() || req.nextUrl.origin}/guardian?token=${token}${language === "sw" ? "&lang=sw" : ""}`;
    const student = user.fullName || user.firstName || t("A student");
    const canSend = isEmail ? channels().email : channels().sms;

    if (!canSend) {
      // On your own computer, show the link so it can be tried out. Never on the live site: the student would see it
      if (process.env.NODE_ENV !== "production") return NextResponse.json({ isReady: false, isSent: false, testLink: link });
      return NextResponse.json({ isReady: false, isSent: false });
    }
    try {
      if (isEmail) {
        await sendEmail({
          to: guardianContact,
          subject: t("{name} needs your permission to learn on F-Shujaa", { name: student }),
          text: `${t("Hello {name},", { name: guardianName })}\n\n${t("{name} is under 18 and wants to use F-Shujaa, a site that teaches tech skills. They need permission from a parent or guardian.", { name: student })}\n\n${t("Read what this means, then say yes or no:")}\n${link}\n\n${t("If you don't know this person, ignore this message.")}`,
          idempotencyKey: `guardian-${details.guardianTokenHash}`,
        });
      } else {
        await sendSms(guardianContact, `F-Shujaa: ${t("{name} needs your permission to learn on F-Shujaa", { name: student })}. ${link}`);
      }
    } catch (err) {
      console.error("[ACCOUNT_SETUP] Couldn't reach the guardian", err);
      throw new HttpError(503, "We couldn't send the message. Check the contact and try again.");
    }
    return NextResponse.json({ isReady: false, isSent: true });
  });
