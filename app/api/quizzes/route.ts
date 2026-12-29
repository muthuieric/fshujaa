import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  const sectionId = searchParams.get("sectionId");
  if (!courseId && !sectionId) return new NextResponse("Missing id", { status: 400 });
  const quizzes = await db.quiz.findMany({
    where: { courseId: courseId || undefined, sectionId: sectionId || undefined, isPublished: true },
    include: { questions: { orderBy: { position: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(quizzes);
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const body = await req.json();
    const { courseId, sectionId, title, description, questions = [] } = body;
    if (!courseId || !title) return new NextResponse("Missing fields", { status: 400 });
    const course = await db.course.findUnique({ where: { id: courseId, instructorId: userId } });
    if (!course) return new NextResponse("Forbidden", { status: 403 });
    const quiz = await db.quiz.create({
      data: {
        courseId, sectionId: sectionId || null, title, description: description || null,
        questions: {
          create: questions.map((q: any, i: number) => ({
            prompt: q.prompt, type: q.type || "MCQ", options: q.options ?? null, correctAnswer: q.correctAnswer ?? null,
            explanation: q.explanation || null, points: q.points || 1, position: i,
          })),
        },
      },
      include: { questions: true },
    });
    return NextResponse.json(quiz);
  } catch (err) {
    console.log("[QUIZZES_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
