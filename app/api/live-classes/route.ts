import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { formatDateTime } from "@/lib/calendar";
import { db } from "@/lib/db";
import { notifyUsers } from "@/lib/notifications";
import { getInstructorId } from "@/lib/roles";
import { liveClassSchema } from "@/lib/validation";

export const POST = (req: NextRequest) =>
  handle("LIVE_CLASSES_POST", async () => {
    const instructorId = await getInstructorId();
    if (!instructorId) return refuse("Unauthorized", 401);
    const parsed = liveClassSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const { courseId, startsAt, ...values } = parsed.data;
    const course = await db.course.findUnique({
      where: { id: courseId, instructorId },
      select: { title: true, enrollments: { select: { studentId: true } } },
    });
    if (!course) return refuse("Course Not Found", 404);

    const live = await db.liveClass.create({ data: { ...values, courseId, startsAt: new Date(startsAt) } });
    await notifyUsers(course.enrollments.map((item) => item.studentId), {
      type: "COURSE_UPDATE",
      title: "New live class",
      body: `${course.title}: ${live.title}, ${formatDateTime(live.startsAt)}`,
      link: "/calendar",
    });
    return NextResponse.json({ id: live.id, sentTo: course.enrollments.length });
  });
