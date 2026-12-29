import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { quizSchema, toQuestionRows } from "@/lib/quiz";
import { errorResponse } from "@/lib/api";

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
        // Timed questions stay hidden until the clock starts, on the quiz page
        questions: quiz.timeLimit ? [] : quiz.questions.map(({ correctAnswer, explanation, ...question }) => question),
      }))
    );
  } catch (err) {
    return errorResponse("QUIZZES_GET", err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { courseId, ...body } = await req.json();
    if (typeof courseId !== "string") return new NextResponse("Missing courseId", { status: 400 });

    const parsed = quizSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });

    const course = await db.course.findUnique({ where: { id: courseId, instructorId: userId } });
    if (!course) return new NextResponse("Forbidden", { status: 403 });

    const { questions, ...quizData } = parsed.data;
    const quiz = await db.quiz.create({
      data: { ...quizData, courseId, questions: { create: toQuestionRows(questions) } },
    });
    return NextResponse.json(quiz);
  } catch (err) {
    return errorResponse("QUIZZES_POST", err);
  }
}
