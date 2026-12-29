import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { generateAIResponse } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { courseId, question, history = [] } = await req.json();
    if (!courseId || !question) return new NextResponse("Missing fields", { status: 400 });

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

    const context = course.sections
      .map((s) => `Section: ${s.title}\nSummary: ${s.summary || ""}\nTranscript: ${(s.transcript || "").slice(0, 1500)}\nDescription: ${(s.description || "").slice(0, 800)}`)
      .join("\n\n")
      .slice(0, 12000);

    const messages = [
      { role: "system" as const, content: "You are an AI tutor for an e-learning course. Answer using only the provided course materials when possible. If unknown, say what to review. Be concise and helpful." },
      { role: "system" as const, content: `Course: ${course.title}\nMaterials:\n${context}` },
      ...history.slice(-6),
      { role: "user" as const, content: question },
    ];

    const result = await generateAIResponse(messages);
    return NextResponse.json(result);
  } catch (err) {
    console.log("[AI_TUTOR_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
