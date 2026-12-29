import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { quizSchema, toQuestionRows } from "@/lib/quiz";

type Params = { params: Promise<{ quizId: string }> };

export async function PUT(req: NextRequest, props: Params) {
  const params = await props.params;
  try {
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = quizSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });

    const quiz = await db.quiz.findUnique({ where: { id: params.quizId, course: { instructorId: userId } } });
    if (!quiz) return new NextResponse("Quiz Not Found", { status: 404 });

    // Past attempts keep their result when the questions change
    const { questions, ...quizData } = parsed.data;
    const updated = await db.quiz.update({
      where: { id: quiz.id },
      data: { ...quizData, questions: { deleteMany: {}, create: toQuestionRows(questions) } },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.log("[QUIZ_PUT]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: Params) {
  const params = await props.params;
  try {
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const { count } = await db.quiz.deleteMany({ where: { id: params.quizId, course: { instructorId: userId } } });
    if (count === 0) return new NextResponse("Quiz Not Found", { status: 404 });
    return new NextResponse("Quiz Deleted", { status: 200 });
  } catch (err) {
    console.log("[QUIZ_DELETE]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
