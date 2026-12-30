import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { emailAbout } from "@/lib/eventEmail";
import { createNotification } from "@/lib/notifications";
import { requirePermission } from "@/lib/roles";

const schema = z.object({ status: z.enum(["APPROVED", "REJECTED"]), note: z.string().trim().max(2000).optional() });

export const PATCH = (req: NextRequest, props: { params: Promise<{ userId: string }> }) =>
  handle("ADMIN_INSTRUCTORS_PATCH", async () => {
    const actorId = await requirePermission("approvals:manage");
    const { userId } = await props.params;
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Invalid request", 400);

    const { status, note } = parsed.data;
    const approved = status === "APPROVED";
    await db.$transaction(async (tx) => {
      const { name } = await tx.instructor.update({ where: { userId }, data: { status, note: note || null, reviewedAt: new Date() } });
      await recordAction(actorId, approved ? "instructor.approved" : "instructor.rejected", [name, note].filter(Boolean).join(": "), tx);
    });
    const event = {
      title: approved ? "You can now teach on F-Shujaa" : "Your instructor application",
      body: approved ? "Your application was approved. Create your first course." : note || "Your application wasn't approved this time.",
      link: approved ? "/instructor/courses" : "/teach",
    };
    await createNotification({ userId: userId, type: "ANNOUNCEMENT", ...event });
    emailAbout([userId], event);
    return NextResponse.json({ ok: true });
  });
