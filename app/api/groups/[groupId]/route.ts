import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { createJoinCode } from "@/lib/groups";
import { getInstructorId } from "@/lib/roles";

type Props = { params: Promise<{ groupId: string }> };

/** Replaces the join code, so an old one that got out stops working. */
export const PATCH = (req: NextRequest, props: Props) =>
  handle("GROUP_PATCH", async () => {
    const leaderId = await getInstructorId();
    if (!leaderId) return refuse("Unauthorized", 401);
    const { count } = await db.group.updateMany({ where: { id: (await props.params).groupId, leaderId }, data: { joinCode: createJoinCode() } });
    return count ? NextResponse.json({ ok: true }) : refuse("Not Found", 404);
  });

export const DELETE = (req: NextRequest, props: Props) =>
  handle("GROUP_DELETE", async () => {
    const leaderId = await getInstructorId();
    if (!leaderId) return refuse("Unauthorized", 401);
    const { count } = await db.group.deleteMany({ where: { id: (await props.params).groupId, leaderId } });
    return count ? NextResponse.json({ ok: true }) : refuse("Not Found", 404);
  });
