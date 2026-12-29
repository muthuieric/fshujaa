import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/roles";
import { pathSchema } from "@/lib/validation";

type Props = { params: Promise<{ pathId: string }> };

export const PUT = (req: NextRequest, props: Props) =>
  handle("PATH_PUT", async () => {
    if (!(await isAdmin())) return refuse("Forbidden", 403);
    const { pathId } = await props.params;
    const parsed = pathSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const { courseIds, ...values } = parsed.data;
    if ((await db.course.count({ where: { id: { in: courseIds } } })) !== courseIds.length) return refuse("A course no longer exists", 400);
    if (!(await db.learningPath.findUnique({ where: { id: pathId } }))) return refuse("Not Found", 404);
    await db.learningPath.update({
      where: { id: pathId },
      data: { ...values, courses: { deleteMany: {}, create: courseIds.map((courseId, position) => ({ courseId, position })) } },
    });
    return NextResponse.json({ ok: true });
  });

export const DELETE = (req: NextRequest, props: Props) =>
  handle("PATH_DELETE", async () => {
    if (!(await isAdmin())) return refuse("Forbidden", 403);
    await db.learningPath.deleteMany({ where: { id: (await props.params).pathId } });
    return NextResponse.json({ ok: true });
  });
