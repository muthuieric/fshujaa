import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/roles";
import { pathSchema } from "@/lib/validation";

export const POST = (req: NextRequest) =>
  handle("PATHS_POST", async () => {
    const actorId = await requirePermission("paths:manage");
    const parsed = pathSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const { courseIds, ...values } = parsed.data;
    if ((await db.course.count({ where: { id: { in: courseIds } } })) !== courseIds.length) return refuse("A course no longer exists", 400);
    const path = await db.learningPath.create({
      data: { ...values, courses: { create: courseIds.map((courseId, position) => ({ courseId, position })) } },
      select: { id: true },
    });
    await recordAction(actorId, "path.saved", values.title);
    return NextResponse.json(path);
  });
