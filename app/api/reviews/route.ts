import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { paginate, pick } from "@/lib/listing";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await limitRequests("review", userId);
    await requireReady(userId);
    const { courseId, rating, comment: rawComment } = await req.json();
    const comment = typeof rawComment === "string" ? rawComment.trim().slice(0, 2000) : "";
    if (!courseId || !rating) return new NextResponse("Missing fields", { status: 400 });

    if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
      return new NextResponse("Rating must be 1 to 5", { status: 400 });
    }

    const access = await getCourseWithAccess(userId, courseId);
    if (!access?.isEnrolled || access.isInstructor) return new NextResponse("Enrollment required to review", { status: 403 });

    const review = await db.review.upsert({
      where: { studentId_courseId: { studentId: userId, courseId } },
      update: { rating: Number(rating), comment: comment || null },
      create: { studentId: userId, courseId, rating: Number(rating), comment: comment || null },
    });
    return NextResponse.json(review);
  } catch (err) {
    return errorResponse("REVIEWS_POST", err);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    if (!courseId) return new NextResponse("Missing courseId", { status: 400 });
    const where = { courseId, isVisible: true, course: { isPublished: true } };
    const sort = pick(searchParams.get("sort"), ["newest", "highest", "lowest"]);
    const { page, pages, skip, take } = paginate(await db.review.count({ where }), searchParams.get("page"), 10);
    const reviews = await db.review.findMany({
      where,
      orderBy: [...(sort === "newest" ? [] : [{ rating: sort === "highest" ? ("desc" as const) : ("asc" as const) }]), { createdAt: "desc" }, { id: "asc" }],
      skip,
      take,
    });
    // No student ids: this list is public
    return NextResponse.json({ reviews: reviews.map(({ id, rating, comment }) => ({ id, rating, comment })), page, pages });
  } catch (err) {
    return errorResponse("REVIEWS_GET", err);
  }
}
