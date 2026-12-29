import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { isAdmin } from "@/lib/roles";

const schema = z.object({ status: z.enum(["APPROVED", "REJECTED"]), note: z.string().trim().max(2000).optional() });

export async function PATCH(req: NextRequest, props: { params: Promise<{ courseId: string }> }) {
  const params = await props.params;
  try {
    if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid request", { status: 400 });

    const course = await db.course.findUnique({
      where: { id: params.courseId },
      include: { _count: { select: { sections: { where: { isPublished: true } } } } },
    });
    if (!course) return new NextResponse("Not Found", { status: 404 });

    const { status, note } = parsed.data;
    const approved = status === "APPROVED";
    if (approved && course._count.sections === 0) {
      return new NextResponse("This course has no published lessons", { status: 400 });
    }

    await db.course.update({
      where: { id: course.id },
      data: { reviewStatus: status, reviewNote: note || null, isPublished: approved },
    });
    await createNotification({
      userId: course.instructorId,
      type: "COURSE_UPDATE",
      title: approved ? "Your course is live" : "Your course needs changes",
      body: approved ? `"${course.title}" was approved and published.` : `"${course.title}": ${note || "It wasn't approved."}`,
      link: `/instructor/courses/${course.id}/basic`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[ADMIN_COURSES_PATCH]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
