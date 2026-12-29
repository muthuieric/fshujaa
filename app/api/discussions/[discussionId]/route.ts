import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recordAction } from "@/lib/audit";
import { hasPermission } from "@/lib/roles";
import { errorResponse } from "@/lib/api";

/** Removes a post and its replies. For the author, the course instructor or a moderator. */
export async function DELETE(req: NextRequest, props: { params: Promise<{ discussionId: string }> }) {
  try {
    const { discussionId } = await props.params;
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const post = await db.discussion.findUnique({
      where: { id: discussionId },
      select: { authorId: true, body: true, course: { select: { instructorId: true } } },
    });
    if (!post) return new NextResponse("Not Found", { status: 404 });
    const isOwn = post.authorId === userId || post.course.instructorId === userId;
    if (!isOwn && !(await hasPermission("posts:moderate"))) return new NextResponse("Forbidden", { status: 403 });

    await db.discussion.delete({ where: { id: discussionId } });
    if (!isOwn) await recordAction(userId, "post.removed", post.body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("DISCUSSION_DELETE", err);
  }
}
