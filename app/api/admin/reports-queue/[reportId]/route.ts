import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

const schema = z.object({ action: z.enum(["KEEP", "REMOVE"]) });

export async function PATCH(req: NextRequest, props: { params: Promise<{ reportId: string }> }) {
  try {
    if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
    const { reportId } = await props.params;
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid request", { status: 400 });

    const report = await db.report.findUnique({ where: { id: reportId } });
    if (!report) return new NextResponse("Not Found", { status: 404 });
    const { discussionId, reviewId } = report;

    if (parsed.data.action === "REMOVE" && discussionId) {
      await db.discussion.delete({ where: { id: discussionId } });
      return NextResponse.json({ ok: true });
    }
    if (parsed.data.action === "REMOVE" && reviewId) {
      await db.review.update({ where: { id: reviewId }, data: { isVisible: false } });
    }
    // Settles every open report about the same post
    await db.report.updateMany({
      where: { resolvedAt: null, ...(discussionId ? { discussionId } : { reviewId }) },
      data: { resolvedAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[REPORTS_QUEUE_PATCH]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
