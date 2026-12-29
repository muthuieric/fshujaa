import { StaffRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { roleNames } from "@/lib/permissions";
import { requirePermission } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

type Props = { params: Promise<{ userId: string }> };
const schema = z.object({ role: z.enum(StaffRole) });

export const PATCH = (req: NextRequest, props: Props) =>
  handle("TEAM_PATCH", async () => {
    const actorId = await requirePermission("team:manage");
    const { userId } = await props.params;
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Choose a role", 400);
    const name = (await getUserNames([userId])).get(userId) || userId;

    await db.$transaction(async (tx) => {
      await tx.staffMember.update({ where: { userId }, data: { role: parsed.data.role, addedBy: actorId } });
      await recordAction(actorId, "team.changed", `${name}: ${roleNames[parsed.data.role]}`, tx);
    });
    return NextResponse.json({ ok: true });
  });

export const DELETE = (req: NextRequest, props: Props) =>
  handle("TEAM_DELETE", async () => {
    const actorId = await requirePermission("team:manage");
    const { userId } = await props.params;
    const name = (await getUserNames([userId])).get(userId) || userId;

    await db.$transaction(async (tx) => {
      await tx.staffMember.delete({ where: { userId } });
      await recordAction(actorId, "team.removed", name, tx);
    });
    return NextResponse.json({ ok: true });
  });
