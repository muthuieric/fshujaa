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
import { assignmentSteps, getNextStep } from "@/lib/steps";
import { Award, CalendarDays, Route, UserRound, Users, WifiOff } from "lucide-react";
import ContinueCard from "@/components/learning/ContinueCard";
import Link from "next/link";
import { redirect } from "next/navigation";

const shortcuts = [
  { label: "Calendar", href: "/calendar", Icon: CalendarDays },
  { label: "Learning paths", href: "/paths", Icon: Route },
  { label: "My groups", href: "/groups", Icon: Users },
  { label: "My certificates", href: "/certificates", Icon: Award },
  { label: "My skills profile", href: "/settings/profile", Icon: UserRound },
  { label: "Offline lessons", href: "/offline", Icon: WifiOff },
];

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
  const isFirstPage = !search.page && !search.status && !search.sort;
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

  const include = {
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
    assignments: assignmentSteps(userId),
  } satisfies Prisma.CourseInclude;

  let coursesWithProgress: any[] = [];
  let lastCourse: any = null;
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
        include,
        orderBy: [sort === "title" ? { title: "asc" } : { createdAt: "desc" }, { id: "asc" }],
        skip: list.skip,
        take: list.take,
      });
      // Looked up by itself, because it may not be on this page of the list
      const last = isFirstPage
        ? await tx.progress.findFirst({
            where: { studentId: userId, openedAt: { not: null }, section: { course: joined } },
            orderBy: { openedAt: "desc" },
            select: { section: { select: { courseId: true } } },
          })
        : null;
      const lastCourse = last && (await tx.course.findUnique({ where: { id: last.section.courseId }, include }));
      return { joinedCount, list, courses, lastCourse };
    });
    joinedCount = mine.joinedCount;
    lastCourse = mine.lastCourse;
    list = mine.list;
    coursesWithProgress = mine.courses;
  } catch (err) {
    console.log("[LearningPage]", err);
    dbError = true;
  }

  const withNextStep = coursesWithProgress.map((course) => ({ course, nextStep: getNextStep(course) }));
  // The course they last opened a lesson in, or the newest one they haven't finished
  const lastStep = lastCourse && getNextStep(lastCourse);
  const current = lastStep ? { course: lastCourse, nextStep: lastStep } : isFirstPage ? withNextStep.find(({ nextStep }) => nextStep) : undefined;

  return (
    <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-8 md:px-8">
      <h1 className="text-3xl font-extrabold md:text-4xl">{t("My Learning")}</h1>

      {dbError && <p className="rounded-md border border-amber-200 bg-amber-50 p-4">{t("We couldn't load your courses. Please try again in a moment.")}</p>}

      {!dbError && joinedCount === 0 && (
        <section className="space-y-4 rounded-md bg-wall p-6 md:p-10">
          <h2 className="text-2xl font-extrabold">{t("Your first course is waiting")}</h2>
          <p className="max-w-[52ch]">{t("You haven't started any courses yet. Explore courses to begin learning.")}</p>
          <Link href="/coursescategory" className="inline-block"><Button size="lg">{t("See the courses")}</Button></Link>
        </section>
      )}

      {current && <ContinueCard course={current.course} nextStep={current.nextStep!} />}

      {joinedCount > 0 && <Achievements studentId={userId} />}

      <nav aria-label={t("More for you")} className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {shortcuts.map(({ label, href, Icon }) => (
          <Link key={href} href={href} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-md border p-2 text-center text-sm font-medium leading-tight hover:border-paint hover:bg-wall">
            <Icon aria-hidden="true" className="h-6 w-6 text-rust" />
            {t(label)}
          </Link>
        ))}
      </nav>

      {joinedCount > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold">{t("Your courses")}</h2>
          {joinedCount > 3 && <ListControls search={search} filters={filters} />}
          {withNextStep.length === 0 && <p>{t("No courses found.")}</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {withNextStep.map(({ course, nextStep }) => (
              <div key={course.id} className="flex flex-col gap-2">
                <CourseCard course={course} />
                {nextStep && course.id !== current?.course.id && (
                  <Link href={nextStep.href} className="truncate px-1 py-1.5 text-sm font-bold text-rust underline underline-offset-4">{t("Continue: {title}", { title: nextStep.title })}</Link>
                )}
                {course.certificates?.length > 0 && (
                  <Link href={`/certificates/verify/${course.certificates[0].certificateNo}`} className="px-1 py-1.5 text-sm font-bold text-green-800 underline underline-offset-4">{t("View certificate")}</Link>
                )}
              </div>
            ))}
          </div>
          <Pagination {...list} search={search} />
        </section>
      )}

      {[{ title: "Saved courses", courses: saved }, { title: "Recommended for you", courses: recommended }].map(({ title, courses }) =>
        courses.length > 0 && (
          <section key={title} className="space-y-5">
            <h2 className="text-2xl font-extrabold">{t(title)}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => <CourseCard key={course.id} course={course} />)}
            </div>
          </section>
        )
      )}

      <p className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-sm">
        <Link href="/settings/reminders" className="py-1 underline underline-offset-4">{t("Reminders")}</Link>
        <Link href="/settings/payments" className="py-1 underline underline-offset-4">{t("My payments")}</Link>
        <Link href="/settings/account" className="py-1 underline underline-offset-4">{t("Privacy and data")}</Link>
      </p>
    </div>
  );
};

export default LearningPage;
