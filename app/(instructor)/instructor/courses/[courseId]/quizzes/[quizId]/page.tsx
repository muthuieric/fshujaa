import { auth } from "@clerk/nextjs/server";
import Page from "@/components/layout/Page";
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
    <Page title={quiz ? "Edit quiz" : "New quiz"} back={{ href: `/instructor/courses/${courseId}/quizzes`, label: "All quizzes" }} narrow>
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
    </Page>
  );
};

export default QuizEditorPage;
