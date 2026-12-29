import CourseCard from "@/components/courses/CourseCard";
import Achievements from "@/components/learning/Achievements";
import { cardInclude, getRecommended } from "@/lib/catalogue";
import { asUser } from "@/lib/asUser";
import { db } from "@/lib/db";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import type { Prisma } from "@prisma/client";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import { getNextStep } from "@/lib/steps";
import Link from "next/link";
import { redirect } from "next/navigation";

const PAGE_SIZE = 12;
const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["all", "All courses"], ["active", "In progress"], ["finished", "Finished"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Newest"], ["title", "Title"]] },
];

const LearningPage = async (props: { searchParams: SearchParams }) => {
  const { userId } = await auth();

  if (!userId) {
    return redirect('/sign-in');
  }

  const t = await getT();

  const search = await readSearch(props.searchParams);
  const status = pick(search.status, ["all", "active", "finished"]);
  const sort = pick(search.sort, ["newest", "title"]);
  const certificate = { certificates: { some: { studentId: userId } } };
  const joined = {
    isPublished: true,
    OR: [
      { enrollments: { some: { studentId: userId } } },
      { purchases: { some: { customerId: userId } } },
      { sections: { some: { progress: { some: { studentId: userId } } } } },
    ],
  };
  const where: Prisma.CourseWhereInput = { AND: [joined, status === "finished" ? certificate : status === "active" ? { NOT: certificate } : {}] };

  let coursesWithProgress: any[] = [];
  let joinedCount = 0;
  let list = paginate(0, search.page, PAGE_SIZE);
  let saved: Awaited<ReturnType<typeof getRecommended>> = [];
  let recommended: Awaited<ReturnType<typeof getRecommended>> = [];
  let dbError = false;
  try {
    [saved, recommended] = await Promise.all([
      db.course.findMany({
        where: { isPublished: true, savedBy: { some: { studentId: userId } }, enrollments: { none: { studentId: userId } }, purchases: { none: { customerId: userId } } },
        include: cardInclude(userId),
      }),
      getRecommended(userId),
    ]);
    recommended = recommended.filter((course) => !saved.some((item) => item.id === course.id));
    const mine = await asUser(userId, async (tx) => {
      const joinedCount = await tx.course.count({ where: joined });
      const list = paginate(await tx.course.count({ where }), search.page, PAGE_SIZE);
      const courses = await tx.course.findMany({
        where,
        include: {
          category: true,
          subCategory: true,
          level: true,
          certificates: { where: { studentId: userId } },
          sections: {
            where: { isPublished: true },
            orderBy: { position: "asc" },
            select: { id: true, title: true, progress: { where: { studentId: userId } } },
          },
          quizzes: {
            where: { isPublished: true },
            orderBy: { createdAt: "asc" },
            select: { id: true, title: true, attempts: { where: { studentId: userId, passed: true }, select: { id: true }, take: 1 } },
          },
        },
        orderBy: [sort === "title" ? { title: "asc" } : { createdAt: "desc" }, { id: "asc" }],
        skip: list.skip,
        take: list.take,
      });
      return { joinedCount, list, courses };
    });
    joinedCount = mine.joinedCount;
    list = mine.list;
    coursesWithProgress = mine.courses;
  } catch (err) {
    console.log("[LearningPage]", err);
    dbError = true;
  }

  return (
    <div className="px-4 py-6 md:mt-5 md:px-10 xl:px-16">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h1 className="text-2xl font-bold">{t("My Learning")}</h1>
        <div className="flex flex-wrap gap-4 text-sm underline">
          <Link href="/calendar">{t("Calendar")}</Link>
          <Link href="/paths">{t("Learning paths")}</Link>
          <Link href="/groups">{t("My groups")}</Link>
          <Link href="/settings/profile">{t("My skills profile")}</Link>
          <Link href="/certificates">{t("My certificates")}</Link>
          <Link href="/offline">{t("Offline lessons")}</Link>
          <Link href="/settings/reminders">{t("Reminders")}</Link>
          <Link href="/settings/account">{t("Privacy and data")}</Link>
        </div>
      </div>
      {joinedCount > 0 && <Achievements studentId={userId} />}
      {joinedCount > 0 && <div className="mt-7"><ListControls search={search} filters={filters} /></div>}
      {dbError ? (
        <div className="mt-7 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">
          {t("We couldn't load your courses. Please try again in a moment.")}
        </div>
      ) : coursesWithProgress.length === 0 ? (
        <div className="mt-7 text-muted-foreground">
          {t(joinedCount > 0 ? "No courses found." : "You haven't started any courses yet. Explore courses to begin learning.")}
        </div>
      ) : (
        <div className="flex flex-wrap gap-7 mt-7">
          {coursesWithProgress.map((course) => {
            const progress = course.sections.reduce((acc: number, section: any) => {
              const hasCompleted = section.progress?.some((p: any) => p.isCompleted) ?? false;
              return hasCompleted ? acc + 1 : acc;
            }, 0);
            const totalSections = course.sections.length;
            const nextStep = getNextStep(course);
            return (
              <div key={course.id} className="space-y-1">
                <CourseCard
                  course={course}
                  progress={progress}
                  totalSections={totalSections}
                />
                {nextStep && (
                  <Link href={nextStep.href} className="block pt-1">
                    <Button className="w-[320px]"><span className="truncate">{t("Continue: {title}", { title: nextStep.title })}</span></Button>
                  </Link>
                )}
                {course.certificates?.length > 0 && (
                  <Link href={`/certificates/verify/${course.certificates[0].certificateNo}`} className="text-xs text-green-700 font-medium px-1 underline">{t("View certificate")}</Link>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-7"><Pagination {...list} search={search} /></div>
      {[{ title: "Saved courses", courses: saved }, { title: "Recommended for you", courses: recommended }].map(({ title, courses }) =>
        courses.length > 0 && (
          <section key={title} className="mt-12">
            <h2 className="text-xl font-bold">{t(title)}</h2>
            <div className="flex flex-wrap gap-7 mt-5">
              {courses.map((course) => <CourseCard key={course.id} course={course} />)}
            </div>
          </section>
        )
      )}
    </div>
  );
};

export default LearningPage;