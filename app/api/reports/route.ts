import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/api";
import { limitRequests } from "@/lib/rateLimit";

const schema = z
  .object({ discussionId: z.string().optional(), reviewId: z.string().optional(), reason: z.string().trim().min(3).max(1000) })
  .refine((value) => !!value.discussionId !== !!value.reviewId);

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await limitRequests("report", userId);
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Say what's wrong", { status: 400 });

    const { discussionId, reviewId, reason } = parsed.data;
    const target = discussionId
      ? await db.discussion.findUnique({ where: { id: discussionId }, select: { courseId: true } })
      : await db.review.findUnique({ where: { id: reviewId, isVisible: true }, select: { courseId: true } });
    if (!target || !(await getCourseWithAccess(userId, target.courseId))?.hasAccess) {
      return new NextResponse("Not Found", { status: 404 });
    }

    // Reporting the same thing twice changes nothing
    await db.report.createMany({ data: [{ reporterId: userId, discussionId, reviewId, reason }], skipDuplicates: true });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("REPORTS_POST", err);
  }
}
