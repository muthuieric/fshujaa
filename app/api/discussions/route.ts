import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const sectionId = searchParams.get("sectionId");
    if (!courseId) return new NextResponse("Missing courseId", { status: 400 });
    const posts = await db.discussion.findMany({
      where: { courseId, sectionId: sectionId || undefined, parentId: null },
      include: { replies: { orderBy: { createdAt: "asc" } } },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: 50,
    });
    return NextResponse.json(posts);
  } catch (err) {
    console.log("[DISCUSSIONS_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { courseId, sectionId, parentId, title, body } = await req.json();
    if (!courseId || !body) return new NextResponse("Missing fields", { status: 400 });

    const post = await db.discussion.create({
      data: { courseId, sectionId: sectionId || null, parentId: parentId || null, title: title || null, body, authorId: userId },
    });

    if (parentId) {
      const parent = await db.discussion.findUnique({ where: { id: parentId } });
      if (parent && parent.authorId !== userId) {
        await createNotification({
          userId: parent.authorId,
          type: "DISCUSSION_REPLY",
          title: "New reply in discussion",
          body: body.slice(0, 140),
          link: `/courses/${courseId}/discussions`,
          metadata: { courseId, discussionId: post.id },
        });
      }
    }
    return NextResponse.json(post);
  } catch (err) {
    console.log("[DISCUSSIONS_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
