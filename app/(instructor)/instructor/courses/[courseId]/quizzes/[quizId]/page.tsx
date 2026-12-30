import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import QuizEditor from "@/components/quizzes/QuizEditor";
import { db } from "@/lib/db";
import { asOptions, DEFAULT_PASS_SCORE } from "@/lib/quiz";

/** Edits a quiz, or creates one when the id is "new". */
const QuizEditorPage = async (props: { params: Promise<{ courseId: string; quizId: string }> }) => {
  const params = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const { courseId, quizId } = params;
  const isNew = quizId === "new";

  const course = await db.course.findUnique({ where: { id: courseId, instructorId: userId }, select: { id: true } });
  if (!course) return redirect("/instructor/courses");

  const quiz = isNew
    ? null
    : await db.quiz.findUnique({
        where: { id: quizId, courseId },
        include: { questions: { orderBy: { position: "asc" } } },
      });
  if (!isNew && !quiz) return redirect(`/instructor/courses/${courseId}/quizzes`);

  return (
    <div className="px-10 py-6 max-w-3xl space-y-6">
      <h1 className="text-xl font-bold">{quiz ? "Edit quiz" : "New quiz"}</h1>
      <QuizEditor
        courseId={courseId}
        quizId={quiz?.id}
        initial={
          quiz
            ? {
                title: quiz.title,
                description: quiz.description || "",
                passScore: quiz.passScore ?? DEFAULT_PASS_SCORE,
                isPublished: quiz.isPublished,
                timeLimit: quiz.timeLimit,
                maxAttempts: quiz.maxAttempts,
                shuffle: quiz.shuffle,
                questions: quiz.questions.map((question) => ({
                  prompt: question.prompt,
                  type: question.type === "MULTI_SELECT" ? "MULTI_SELECT" : "MCQ",
                  options: asOptions(question.options),
                  correctAnswer: question.correctAnswer as number[],
                  explanation: question.explanation || "",
                })),
              }
            : undefined
        }
      />
    </div>
  );
};

export default QuizEditorPage;
