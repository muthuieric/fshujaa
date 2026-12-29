import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import CourseTabs from "@/components/instructor/CourseTabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { db } from "@/lib/db";
import { DEFAULT_PASS_SCORE } from "@/lib/quiz";

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["all", "All"], ["published", "Published"], ["draft", "Draft"]] },
  { name: "sort", label: "Sort by", options: [["oldest", "Oldest"], ["newest", "Newest"], ["title", "Title"]] },
];

const CourseQuizzesPage = async (props: { params: Promise<{ courseId: string }>; searchParams: SearchParams }) => {
  const [params, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: params.courseId, instructorId: userId },
    select: {
      id: true,
    },
  });
  if (!course) return redirect("/instructor/courses");

  const status = pick(search.status, ["all", "published", "draft"]);
  const sort = pick(search.sort, ["oldest", "newest", "title"]);
  const where = {
    courseId: params.courseId,
    ...(status === "all" ? {} : { isPublished: status === "published" }),
    ...(search.q ? { title: contains(search.q) } : {}),
  };
  const list = paginate(await db.quiz.count({ where }), search.page, 20);
  const quizzes = await db.quiz.findMany({
    where,
    orderBy: [sort === "title" ? { title: "asc" } : { createdAt: sort === "newest" ? "desc" : "asc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
    select: { id: true, title: true, isPublished: true, passScore: true, _count: { select: { questions: true, attempts: { where: { submittedAt: { not: null } } } } } },
  });

  const base = `/instructor/courses/${course.id}`;

  return (
    <div className="px-10 py-6 space-y-6">
      <CourseTabs courseId={course.id} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Quizzes</h1>
        <Link href={`${base}/quizzes/new`}><Button>New quiz</Button></Link>
      </div>

      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {quizzes.length === 0 && (
        <p className="text-muted-foreground">
          No quizzes yet. Students must pass every published quiz to earn the course certificate.
        </p>
      )}
      <div className="space-y-3">
        {quizzes.map((quiz) => (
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
      <Pagination {...list} search={search} />
    </div>
  );
};

export default CourseQuizzesPage;
