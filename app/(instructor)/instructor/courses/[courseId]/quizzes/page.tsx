import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { DEFAULT_PASS_SCORE } from "@/lib/quiz";

const CourseQuizzesPage = async ({ params }: { params: { courseId: string } }) => {
  const { userId } = auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: params.courseId, instructorId: userId },
    select: {
      id: true,
      quizzes: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          title: true,
          isPublished: true,
          passScore: true,
          _count: { select: { questions: true, attempts: true } },
        },
      },
    },
  });
  if (!course) return redirect("/instructor/courses");

  const base = `/instructor/courses/${course.id}`;

  return (
    <div className="px-10 py-6 space-y-6">
      <div className="flex flex-wrap gap-5">
        <Link href={`${base}/basic`}><Button variant="outline">Basic Information</Button></Link>
        <Link href={`${base}/sections`}><Button variant="outline">Curriculum</Button></Link>
        <Link href={`${base}/quizzes`}><Button>Quizzes</Button></Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Quizzes</h1>
        <Link href={`${base}/quizzes/new`}><Button>New quiz</Button></Link>
      </div>

      {course.quizzes.length === 0 && (
        <p className="text-muted-foreground">
          No quizzes yet. Students must pass every published quiz to earn the course certificate.
        </p>
      )}
      <div className="space-y-3">
        {course.quizzes.map((quiz) => (
          <Link
            key={quiz.id}
            href={`${base}/quizzes/${quiz.id}`}
            className="flex flex-wrap items-center justify-between gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]"
          >
            <div>
              <p className="font-semibold">{quiz.title}</p>
              <p className="text-sm text-muted-foreground">
                Questions: {quiz._count.questions} · Pass mark: {quiz.passScore ?? DEFAULT_PASS_SCORE}% · Attempts: {quiz._count.attempts}
              </p>
            </div>
            <Badge variant={quiz.isPublished ? "default" : "outline"}>{quiz.isPublished ? "Published" : "Draft"}</Badge>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CourseQuizzesPage;
