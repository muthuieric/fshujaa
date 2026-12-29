import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { contains, paginate, pick } from "@/lib/listing";
import type { Prisma } from "@prisma/client";
import { getUserNames } from "@/lib/users";
import { z } from "zod";
import { createNotification } from "@/lib/notifications";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

const postSchema = z.object({
  courseId: z.string().min(1),
  sectionId: z.string().nullish(),
  parentId: z.string().nullish(),
  title: z.string().trim().max(200).nullish(),
  body: z.string().trim().min(1).max(5000),
});

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const sectionId = searchParams.get("sectionId");
    if (!courseId) return new NextResponse("Missing courseId", { status: 400 });
    const access = await getCourseWithAccess(userId, courseId);
    if (!access?.hasAccess) return new NextResponse("Forbidden", { status: 403 });
    const sort = pick(searchParams.get("sort"), ["newest", "oldest", "unanswered"]);
    const query = (searchParams.get("q") || "").trim().slice(0, 100);
    const where: Prisma.DiscussionWhereInput = {
      courseId,
      sectionId: sectionId || undefined,
      parentId: null,
      ...(sort === "unanswered" ? { replies: { none: {} } } : {}),
      ...(query ? { OR: [{ title: contains(query) }, { body: contains(query) }, { replies: { some: { body: contains(query) } } }] } : {}),
    };
    const { page, pages, skip, take } = paginate(await db.discussion.count({ where }), searchParams.get("page"), 10);
    const posts = await db.discussion.findMany({
      where,
      include: { replies: { orderBy: { createdAt: "asc" }, take: 100 } },
      orderBy: [{ isPinned: "desc" }, { createdAt: sort === "oldest" ? "asc" : "desc" }, { id: "asc" }],
      skip,
      take,
    });

    const names = await getUserNames(posts.flatMap((post) => [post.authorId, ...post.replies.map((reply) => reply.authorId)]));
    const present = (post: { id: string; authorId: string; title: string | null; body: string; createdAt: Date }) => ({
      id: post.id,
      title: post.title,
      body: post.body,
      createdAt: post.createdAt,
      author: names.get(post.authorId) || null,
      isInstructor: post.authorId === access.course.instructorId,
      isMine: post.authorId === userId,
      canRemove: post.authorId === userId || access.isInstructor,
    });
    return NextResponse.json({ posts: posts.map((post) => ({ ...present(post), replies: post.replies.map(present) })), page, pages });
  } catch (err) {
    return errorResponse("DISCUSSIONS_GET", err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await limitRequests("discussion", userId);
    await requireReady(userId);
    const parsed = postSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Write a message of up to 5,000 characters", { status: 400 });
    const { courseId, sectionId, parentId, title, body } = parsed.data;
    if (!(await getCourseWithAccess(userId, courseId))?.hasAccess) return new NextResponse("Forbidden", { status: 403 });

    // A lesson or parent post from another course must not be attached here
    if (sectionId && !(await db.section.findUnique({ where: { id: sectionId, courseId } }))) {
      return new NextResponse("Section not found", { status: 404 });
    }
    if (parentId && !(await db.discussion.findUnique({ where: { id: parentId, courseId, parentId: null } }))) {
      return new NextResponse("Discussion not found", { status: 404 });
    }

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
    return NextResponse.json({ id: post.id });
  } catch (err) {
    return errorResponse("DISCUSSIONS_POST", err);
  }
}
