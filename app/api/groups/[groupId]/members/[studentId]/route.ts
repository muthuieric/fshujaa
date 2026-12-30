import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";

/** Leaves a group, or removes someone from a group you lead. */
export const DELETE = (req: NextRequest, props: { params: Promise<{ groupId: string; studentId: string }> }) =>
  handle("GROUP_MEMBER_DELETE", async () => {
    const { userId } = await auth();
    if (!userId) return refuse("Unauthorized", 401);
    const { groupId, studentId } = await props.params;
    const { count } = await db.groupMember.deleteMany({
      where: { groupId, studentId, ...(studentId === userId ? {} : { group: { leaderId: userId } }) },
    });
    return count ? NextResponse.json({ ok: true }) : refuse("Not Found", 404);
  });
