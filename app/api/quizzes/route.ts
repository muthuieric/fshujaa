import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const sectionId = searchParams.get("sectionId");
    if (!courseId) return new NextResponse("Missing courseId", { status: 400 });

    const access = await getCourseWithAccess(userId, courseId);
    if (!access?.hasAccess) return new NextResponse("Forbidden", { status: 403 });

    const quizzes = await db.quiz.findMany({
      where: { courseId, sectionId: sectionId || undefined, isPublished: true },
      include: { questions: { orderBy: { position: "asc" } } },
      orderBy: { createdAt: "desc" },
    });

    // Only the instructor may see the answers
    if (access.isInstructor) return NextResponse.json(quizzes);
    return NextResponse.json(
      quizzes.map((quiz) => ({
        ...quiz,
        questions: quiz.questions.map(({ correctAnswer, explanation, ...question }) => question),
      }))
    );
  } catch (err) {
    console.log("[QUIZZES_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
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
