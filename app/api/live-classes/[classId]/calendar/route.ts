import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { handle, refuse } from "@/lib/api";
import { toCalendarFile } from "@/lib/calendar";
import { db } from "@/lib/db";

export const GET = (req: NextRequest, props: { params: Promise<{ classId: string }> }) =>
  handle("LIVE_CLASS_CALENDAR", async () => {
    const { userId } = await auth();
    if (!userId) return refuse("Unauthorized", 401);
    const live = await db.liveClass.findUnique({ where: { id: (await props.params).classId } });
    if (!live || !(await getCourseWithAccess(userId, live.courseId))?.hasAccess) return refuse("Not Found", 404);

    return new NextResponse(toCalendarFile(live), {
      headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="live-class.ics"', "Cache-Control": "no-store" },
    });
  });
