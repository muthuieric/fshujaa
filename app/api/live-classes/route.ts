import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { formatDateTime } from "@/lib/calendar";
import { db } from "@/lib/db";
import { emailAbout } from "@/lib/eventEmail";
import { notifyUsers } from "@/lib/notifications";
import { getInstructorId } from "@/lib/roles";
import { liveClassSchema } from "@/lib/validation";
import { limitRequests } from "@/lib/rateLimit";

export const POST = (req: NextRequest) =>
  handle("LIVE_CLASSES_POST", async () => {
    const instructorId = await getInstructorId();
    if (!instructorId) return refuse("Unauthorized", 401);
    await limitRequests("live-class", instructorId);
    const parsed = liveClassSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const { courseId, startsAt, ...values } = parsed.data;
    const course = await db.course.findUnique({
      where: { id: courseId, instructorId },
      select: { title: true, enrollments: { select: { studentId: true } } },
    });
    if (!course) return refuse("Course Not Found", 404);

    const live = await db.liveClass.create({ data: { ...values, courseId, startsAt: new Date(startsAt) } });
    const students = course.enrollments.map((item) => item.studentId);
    const event = {
      title: "New live class",
      body: `${course.title}: ${live.title}, ${formatDateTime(live.startsAt)}`,
      link: "/calendar",
    };
    await notifyUsers(students, { type: "COURSE_UPDATE", ...event });
    emailAbout(students, event);
    return NextResponse.json({ id: live.id, sentTo: course.enrollments.length });
  });
