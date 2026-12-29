import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { z } from "zod";
import { AI_LIMIT_MESSAGE, aiEnabled, generateAIResponse, takeAiRequest } from "@/lib/ai";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";

const schema = z.object({ courseId: z.string().min(1), question: z.string().trim().min(1).max(1000) });

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    await requireReady(userId);
    if (!aiEnabled()) return new NextResponse("AI is not set up", { status: 503 });
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Ask a question of up to 1,000 characters", { status: 400 });
    const { courseId, question } = parsed.data;

    const course = await db.course.findUnique({
      where: { id: courseId },
      include: {
        sections: {
          where: { isPublished: true },
          orderBy: { position: "asc" },
          select: { id: true, title: true, description: true, summary: true, transcript: true },
        },
      },
    });
    if (!course) return new NextResponse("Course not found", { status: 404 });
    if (!(await getCourseWithAccess(userId, courseId))?.hasAccess) return new NextResponse("Forbidden", { status: 403 });
    if (!(await takeAiRequest(userId))) return new NextResponse(AI_LIMIT_MESSAGE, { status: 429 });

    const context = course.sections
      .map((s) => `Section: ${s.title}\nSummary: ${s.summary || ""}\nTranscript: ${(s.transcript || "").slice(0, 1500)}\nDescription: ${(s.description || "").slice(0, 800)}`)
      .join("\n\n")
      .slice(0, 12000);

    const messages = [
      { role: "system" as const, content: "You are an AI tutor for an e-learning course. Answer using only the provided course materials when possible. If unknown, say what to review. Be concise and helpful." },
      { role: "system" as const, content: `Course: ${course.title}\nMaterials:\n${context}` },
      { role: "user" as const, content: question },
    ];

    const result = await generateAIResponse(messages);
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse("AI_TUTOR_POST", err);
  }
}
