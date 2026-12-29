import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { announcementSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = announcementSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });
    const { courseId, title, body } = parsed.data;

    const course = await db.course.findUnique({
      where: { id: courseId, instructorId: userId },
      select: { title: true, enrollments: { select: { studentId: true } } },
    });
    if (!course) return new NextResponse("Course Not Found", { status: 404 });

    await db.$transaction([
      db.announcement.create({ data: { courseId, authorId: userId, title, body } }),
      db.notification.createMany({
        data: course.enrollments.map(({ studentId }) => ({
          userId: studentId,
          type: "ANNOUNCEMENT" as const,
          title: `${course.title}: ${title}`,
          body,
          link: `/courses/${courseId}/overview`,
        })),
      }),
    ]);
    return NextResponse.json({ sentTo: course.enrollments.length });
  } catch (err) {
    console.log("[ANNOUNCEMENTS_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
