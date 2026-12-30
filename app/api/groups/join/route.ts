import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { tidyJoinCode } from "@/lib/groups";
import { getUserNames } from "@/lib/users";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

const schema = z.object({ code: z.string().max(50), confirm: z.boolean() });

/** First shows what the group is and who'll see the student's progress. Joins only once they agree. */
export const POST = (req: NextRequest) =>
  handle("GROUPS_JOIN", async () => {
    const { userId } = await auth();
    if (!userId) return refuse("Unauthorized", 401);
    await limitRequests("join-group", userId);
    await requireReady(userId);
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Enter the group code", 400);

    const group = await db.group.findUnique({
      where: { joinCode: tidyJoinCode(parsed.data.code) },
      select: { id: true, name: true, leaderId: true, courses: { select: { course: { select: { title: true } } } } },
    });
    if (!group) return refuse("No group has this code. Check it and try again.", 404);
    if (group.leaderId === userId) return refuse("You lead this group", 400);

    if (!parsed.data.confirm) {
      const names = await getUserNames([group.leaderId]);
      return NextResponse.json({ name: group.name, leader: names.get(group.leaderId) || null, courses: group.courses.map(({ course }) => course.title) });
    }
    await db.groupMember.createMany({ data: [{ groupId: group.id, studentId: userId }], skipDuplicates: true });
    return NextResponse.json({ ok: true });
  });
