import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

/** Removes a post and its replies. For the author, the course instructor or an admin. */
export async function DELETE(req: NextRequest, props: { params: Promise<{ discussionId: string }> }) {
  try {
    const { discussionId } = await props.params;
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const post = await db.discussion.findUnique({
      where: { id: discussionId },
      select: { authorId: true, course: { select: { instructorId: true } } },
    });
    if (!post) return new NextResponse("Not Found", { status: 404 });
    if (post.authorId !== userId && post.course.instructorId !== userId && !(await isAdmin())) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    await db.discussion.delete({ where: { id: discussionId } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[DISCUSSION_DELETE]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
