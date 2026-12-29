import { auth } from "@clerk/nextjs/server";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { isFreeCourse } from "@/lib/access";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/formatPrice";
import { getT } from "@/lib/i18n/server";
import { getCourseProgress } from "@/lib/progress";

const PathPage = async (props: { params: Promise<{ pathId: string }> }) => {
  const [{ pathId }, { userId }, t] = await Promise.all([props.params, auth(), getT()]);
  const path = await db.learningPath.findUnique({
    where: { id: pathId, isPublished: true },
    include: {
      courses: {
        where: { course: { isPublished: true } },
        orderBy: { position: "asc" },
        select: { course: { select: { id: true, title: true, subtitle: true, price: true } } },
      },
    },
  });
  if (!path) return notFound();

  const courses = path.courses.map((item) => item.course);
  const progress = await getCourseProgress(userId, courses.map((course) => course.id));
  const finished = courses.filter((course) => progress.get(course.id)?.isFinished).length;
  const next = courses.find((course) => !progress.get(course.id)?.isFinished);

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div className="space-y-2">
        <Link href="/paths" className="text-sm underline">{t("Learning paths")}</Link>
        <h1 className="text-2xl font-bold">{path.title}</h1>
        <p className="whitespace-pre-wrap">{path.description}</p>
        {userId && <p className="text-sm font-medium">{t("{done} of {total} courses finished", { done: finished, total: courses.length })}</p>}
      </div>
      {next && (
        <Link href={`/courses/${next.id}/overview`} className="inline-block">
          <Button className="h-auto whitespace-normal text-left">{t("Continue: {title}", { title: next.title })}</Button>
        </Link>
      )}
      <ol className="space-y-3">
        {courses.map((course, index) => {
          const state = progress.get(course.id)!;
          return (
            <li key={course.id}>
              <Link href={`/courses/${course.id}/overview`} className="flex items-start gap-4 border rounded-lg p-4 hover:bg-[#FFF8EB]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-shujaa font-bold">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{course.title}</span>
                  {course.subtitle && <span className="block text-sm text-muted-foreground">{course.subtitle}</span>}
                  <span className="block text-sm mt-1">
                    {isFreeCourse(course) ? t("Free") : formatPrice(course.price!)}
                    {userId && ` · ${t("{done} of {total} lessons completed", { done: state.done, total: state.total })}`}
                  </span>
                </span>
                {state.isFinished && <CheckCircle className="h-5 w-5 shrink-0 text-green-700" aria-label={t("Finished")} />}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default PathPage;
