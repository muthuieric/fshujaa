import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { requirePermission } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

/** Records that an admin holds a signed form from a parent or guardian. */
export const POST = (req: NextRequest, props: { params: Promise<{ userId: string }> }) =>
  handle("CONSENT_POST", async () => {
    const actorId = await requirePermission("consents:manage");
    const { userId } = await props.params;
    if (userId === actorId) return refuse("Someone else has to confirm this for you", 400);
    const name = (await getUserNames([userId])).get(userId) || userId;

    await db.$transaction(async (tx) => {
      await tx.accountSetup.update({ where: { userId, agreedAt: null }, data: { agreedAt: new Date(), declinedAt: null, confirmedBy: actorId } });
      await recordAction(actorId, "consent.confirmed", name, tx);
    });
    await createNotification({ userId, type: "ANNOUNCEMENT", title: "Your account is ready", body: "Your parent or guardian agreed.", link: "/coursescategory" });
    return NextResponse.json({ ok: true });
  });
