import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/roles";
import { pathSchema } from "@/lib/validation";

type Props = { params: Promise<{ pathId: string }> };

export const PUT = (req: NextRequest, props: Props) =>
  handle("PATH_PUT", async () => {
    const actorId = await requirePermission("paths:manage");
    const { pathId } = await props.params;
    const parsed = pathSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const { courseIds, ...values } = parsed.data;
    if ((await db.course.count({ where: { id: { in: courseIds } } })) !== courseIds.length) return refuse("A course no longer exists", 400);
    await db.learningPath.update({
      where: { id: pathId },
      data: { ...values, courses: { deleteMany: {}, create: courseIds.map((courseId, position) => ({ courseId, position })) } },
    });
    await recordAction(actorId, "path.saved", values.title);
    return NextResponse.json({ ok: true });
  });

export const DELETE = (req: NextRequest, props: Props) =>
  handle("PATH_DELETE", async () => {
    const actorId = await requirePermission("paths:manage");
    const path = await db.learningPath.delete({ where: { id: (await props.params).pathId } });
    await recordAction(actorId, "path.deleted", path.title);
    return NextResponse.json({ ok: true });
  });
