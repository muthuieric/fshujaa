import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { formatDateTime, getUpcoming } from "@/lib/calendar";
import { db } from "@/lib/db";
import { emailAbout } from "@/lib/eventEmail";
import { notifyUsers } from "@/lib/notifications";
import { getInstructorId } from "@/lib/roles";

export const DELETE = (req: NextRequest, props: { params: Promise<{ classId: string }> }) =>
  handle("LIVE_CLASS_DELETE", async () => {
    const instructorId = await getInstructorId();
    if (!instructorId) return refuse("Unauthorized", 401);
    const live = await db.liveClass.findUnique({
      where: { id: (await props.params).classId, course: { instructorId } },
      include: { course: { select: { title: true, enrollments: { select: { studentId: true } } } } },
    });
    if (!live) return refuse("Not Found", 404);

    await db.liveClass.delete({ where: { id: live.id } });
    // Nobody needs to hear that a finished class was tidied away
    if (getUpcoming([live]).length > 0) {
      const students = live.course.enrollments.map((item) => item.studentId);
      const event = {
        title: "Live class cancelled",
        body: `${live.course.title}: ${live.title}, ${formatDateTime(live.startsAt)}`,
        link: "/calendar",
      };
      await notifyUsers(students, { type: "COURSE_UPDATE", ...event });
      emailAbout(students, event);
    }
    return NextResponse.json({ ok: true });
  });
