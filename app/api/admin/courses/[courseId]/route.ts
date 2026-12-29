import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { hasPermission, requirePermission } from "@/lib/roles";

const schema = z.object({ status: z.enum(["APPROVED", "REJECTED"]), note: z.string().trim().max(2000).optional() });

export const PATCH = (req: NextRequest, props: { params: Promise<{ courseId: string }> }) =>
  handle("ADMIN_COURSES_PATCH", async () => {
    const actorId = await requirePermission("approvals:manage");
    const { courseId } = await props.params;
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Invalid request", 400);

    const course = await db.course.findUnique({
      where: { id: courseId },
      include: { _count: { select: { sections: { where: { isPublished: true } } } } },
    });
    if (!course) return refuse("Not Found", 404);

    const { status, note } = parsed.data;
    const approved = status === "APPROVED";
    if (course.instructorId === actorId && !(await hasPermission("courses:teach"))) return refuse("Someone else has to review your own course", 400);
    if (approved && course._count.sections === 0) return refuse("This course has no published lessons", 400);

    await db.$transaction(async (tx) => {
      await tx.course.update({ where: { id: course.id }, data: { reviewStatus: status, reviewNote: note || null, isPublished: approved } });
      await recordAction(actorId, approved ? "course.approved" : "course.rejected", [course.title, note].filter(Boolean).join(": "), tx);
    });
    await createNotification({
      userId: course.instructorId,
      type: "COURSE_UPDATE",
      title: approved ? "Your course is live" : "Your course needs changes",
      body: approved ? `"${course.title}" was approved and published.` : `"${course.title}": ${note || "It wasn't approved."}`,
      link: `/instructor/courses/${course.id}/basic`,
    });
    return NextResponse.json({ ok: true });
  });
