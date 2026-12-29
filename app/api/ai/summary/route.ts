import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { AI_LIMIT_MESSAGE, aiEnabled, summarizeText, takeAiRequest } from "@/lib/ai";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await requireReady(userId);
    if (!aiEnabled()) return new NextResponse("AI is not set up", { status: 503 });
    const { sectionId } = await req.json();
    if (typeof sectionId !== "string") return new NextResponse("Missing id", { status: 400 });

    const section = await db.section.findUnique({ where: { id: sectionId, isPublished: true } });
    if (!section) return new NextResponse("Not found", { status: 404 });
    if (!(await getCourseWithAccess(userId, section.courseId))?.hasAccess) return new NextResponse("Forbidden", { status: 403 });

    // One summary serves everyone until the lesson changes
    if (section.summary) return NextResponse.json({ summary: section.summary });
    if (!(await takeAiRequest(userId))) return new NextResponse(AI_LIMIT_MESSAGE, { status: 429 });

    const source = [section.title, section.description, section.transcript].filter(Boolean).join("\n\n");
    const summary = await summarizeText(source);
    await db.section.update({ where: { id: sectionId }, data: { summary } });
    return NextResponse.json({ summary });
  } catch (err) {
    return errorResponse("AI_SUMMARY_POST", err);
  }
}
