import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { createJoinCode } from "@/lib/groups";
import { getInstructorId } from "@/lib/roles";
import { groupSchema } from "@/lib/validation";

export const POST = (req: NextRequest) =>
  handle("GROUPS_POST", async () => {
    const leaderId = await getInstructorId();
    if (!leaderId) return refuse("Unauthorized", 401);
    const parsed = groupSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const { name, courseIds } = parsed.data;
    if ((await db.course.count({ where: { id: { in: courseIds }, isPublished: true } })) !== courseIds.length) {
      return refuse("One of these courses isn't published", 400);
    }
    const group = await db.group.create({
      data: { name, leaderId, joinCode: createJoinCode(), courses: { create: courseIds.map((courseId) => ({ courseId })) } },
      select: { id: true },
    });
    return NextResponse.json(group);
  });
