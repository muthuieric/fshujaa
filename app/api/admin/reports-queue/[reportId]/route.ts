import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/roles";

const schema = z.object({ action: z.enum(["KEEP", "REMOVE"]) });

export const PATCH = (req: NextRequest, props: { params: Promise<{ reportId: string }> }) =>
  handle("REPORTS_QUEUE_PATCH", async () => {
    const actorId = await requirePermission("posts:moderate");
    const { reportId } = await props.params;
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Invalid request", 400);

    const report = await db.report.findUnique({
      where: { id: reportId },
      include: { discussion: { select: { body: true } }, review: { select: { comment: true } } },
    });
    if (!report) return refuse("Not Found", 404);
    const { discussionId, reviewId } = report;
    const isRemoving = parsed.data.action === "REMOVE";

    await db.$transaction(async (tx) => {
      await recordAction(actorId, isRemoving ? "post.removed" : "post.kept", report.discussion?.body || report.review?.comment || "", tx);
      if (isRemoving && discussionId) {
        // Its reports go with it
        await tx.discussion.delete({ where: { id: discussionId } });
        return;
      }
      if (isRemoving && reviewId) await tx.review.update({ where: { id: reviewId }, data: { isVisible: false } });
      // Settles every open report about the same post
      await tx.report.updateMany({ where: { resolvedAt: null, ...(discussionId ? { discussionId } : { reviewId }) }, data: { resolvedAt: new Date() } });
    });
    return NextResponse.json({ ok: true });
  });
