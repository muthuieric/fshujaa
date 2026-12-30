import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashToken } from "@/lib/accountSetup";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";

const schema = z.object({ token: z.string().min(20).max(100), agrees: z.boolean() });

/** A parent or guardian's answer. They have no account: the private link shows it's them. */
export const POST = (req: NextRequest) =>
  handle("GUARDIAN_POST", async () => {
    const { token, agrees } = schema.parse(await req.json());
    const where = { guardianTokenHash: hashToken(token) };
    const setup = await db.accountSetup.findUnique({ where });
    if (!setup) return refuse("This link is no longer valid", 404);

    // They can change their mind later with the same link
    await db.accountSetup.update({
      where,
      data: agrees ? { agreedAt: setup.agreedAt ?? new Date(), declinedAt: null, confirmedBy: null } : { agreedAt: null, declinedAt: new Date() },
    });
    if (agrees && !setup.agreedAt) {
      await createNotification({ userId: setup.userId, type: "ANNOUNCEMENT", title: "Your account is ready", body: "Your parent or guardian agreed.", link: "/coursescategory" });
    }
    return NextResponse.json({ ok: true });
  });
