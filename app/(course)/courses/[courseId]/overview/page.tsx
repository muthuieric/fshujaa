import { clerkClient, auth } from "@clerk/nextjs/server";
import { titleClass } from "@/components/layout/Page";
import type { Metadata } from "next";
import { Check, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import EnrollButton from "@/components/courses/EnrollButton";
import SaveCourseButton from "@/components/courses/SaveCourseButton";
import LiveClassCard from "@/components/live/LiveClassCard";
import { getUpcoming, startedRecently } from "@/lib/calendar";
import { aiEnabled } from "@/lib/ai";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/formatPrice";
import { issueCertificateIfEligible } from "@/lib/learning";
import { DEFAULT_PASS_SCORE } from "@/lib/quiz";
import { getLanguage, getT } from "@/lib/i18n/server";
import { cleanHtml } from "@/lib/richText";
import { siteUrl } from "@/lib/site";
import { Progress } from "@/components/ui/progress";
import { assignmentSteps, getNextStep, getStepProgress } from "@/lib/steps";
import { Button } from "@/components/ui/button";
import ReadText from "@/components/custom/ReadText";
import CourseReviews from "@/components/reviews/CourseReviews";
import AITutor from "@/components/ai/AITutor";

/** What search engines and shared links show. */
export async function generateMetadata(props: { params: Promise<{ courseId: string }> }): Promise<Metadata> {
  const { courseId } = await props.params;
  const course = await db.course.findUnique({ where: { id: courseId, isPublished: true }, select: { title: true, subtitle: true, description: true, imageUrl: true } });
  if (!course) return {};
  const description = (course.subtitle || cleanHtml(course.description).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 160);
  const images = course.imageUrl && siteUrl() ? [`${siteUrl()}${course.imageUrl}`] : undefined;
  return { title: `${course.title} | F-Shujaa`, description, openGraph: { title: course.title, description, images } };
}

const CourseOverview = async (props: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ payment?: string }>;
}) => {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { userId } = await auth();
  const [t, language] = await Promise.all([getT(), getLanguage()]);
  const course = await db.course.findUnique({
    where: {
      id: params.courseId,
      isPublished: true,
    },
    include: {
      sections: {
        where: { isPublished: true },
        orderBy: { position: "asc" },
        select: { id: true, title: true, titleSw: true, isFree: true, progress: { where: { studentId: userId || "" }, select: { isCompleted: true } } },
      },
      announcements: { where: { published: true }, orderBy: { createdAt: "desc" }, take: 3 },
      assignments: assignmentSteps(userId || ""),
      reviews: { where: { isVisible: true } },
      quizzes: {
        where: { isPublished: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          title: true,
          passScore: true,
          attempts: { where: { studentId: userId || "", passed: true }, select: { id: true }, take: 1 },
        },
      },
    },
  });

  if (!course) {
    return redirect("/");
  }

  // A deleted Clerk account shouldn't take the whole page down
  const instructor = await (await clerkClient()).users.getUser(course.instructorId).catch(() => null);
  const level = course.levelId ? await db.level.findUnique({ where: { id: course.levelId } }) : null;
  const { isFree, isInstructor, isEnrolled, hasAccess } = await getCourseAccess(userId, course);
  // Also issues one here, in case the last requirement was removed by the instructor
  const certificate = userId
    ? (await db.certificate.findUnique({ where: { studentId_courseId: { studentId: userId, courseId: course.id } } })) ||
      (isEnrolled ? await issueCertificateIfEligible(userId, course.id) : null)
    : null;
  const [saved, liveClasses] = await Promise.all([
    userId ? db.savedCourse.findUnique({ where: { studentId_courseId: { studentId: userId, courseId: course.id } } }) : null,
    hasAccess ? db.liveClass.findMany({ where: { courseId: course.id, startsAt: { gt: startedRecently() } } }) : [],
  ]);
  const upcomingClasses = getUpcoming(liveClasses);
  const nextStep = getNextStep(course);
  const progress = getStepProgress(course);
  const { lessonsLeft, quizzesLeft, assignmentsLeft, assignmentsWaiting } = progress;
  const left = [
    lessonsLeft > 0 && t(lessonsLeft === 1 ? "1 lesson" : "{count} lessons", { count: lessonsLeft }),
    quizzesLeft > 0 && t(quizzesLeft === 1 ? "1 quiz" : "{count} quizzes", { count: quizzesLeft }),
    assignmentsLeft > 0 && t(assignmentsLeft === 1 ? "1 assignment" : "{count} assignments", { count: assignmentsLeft }),
  ].filter(Boolean).join(", ");
  const avgRating = course.reviews.length
    ? (course.reviews.reduce((a, r) => a + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;

  const certificateRule =
    course.quizzes.length > 0 && course.assignments.length > 0
      ? "Complete every lesson and pass every quiz and assignment to earn a certificate."
      : course.assignments.length > 0
        ? "Complete every lesson and pass every assignment to earn a certificate."
        : course.quizzes.length > 0
          ? "Complete every lesson and pass every quiz to earn a certificate."
          : "Complete every lesson to earn a certificate.";

  const facts: [string, string][] = [
    [t("Level"), t(level?.name || "All levels")],
    [t("Price"), isFree ? t("Free") : formatPrice(course.price!)],
    [t("Lessons"), String(course.sections.length)],
    ...(avgRating ? [[t("Rating"), t("{rating} of 5, from {count}", { rating: avgRating, count: course.reviews.length })] as [string, string]] : []),
  ];

  return (
    <main className="flex w-full max-w-[1064px] flex-col gap-8 px-4 py-8 md:px-8">
      <header className="space-y-5">
        <div className="space-y-2">
          <h1 className={titleClass}>{course.title}</h1>
          {course.subtitle && <p className="text-lg text-muted-foreground">{course.subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <Image src={instructor?.imageUrl || "/avatar_placeholder.jpg"} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
          <p>{t("Taught by {name}", { name: instructor?.fullName || t("Unknown") })}</p>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-3 border-y py-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-lg font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {certificate && (
          <Link href={`/certificates/verify/${certificate.certificateNo}`} className="inline-block font-bold text-green-800 underline underline-offset-4">
            {t("View your certificate")}
          </Link>
        )}
      </header>

      {searchParams.payment === "pending" && !hasAccess && (
        <p className="bg-wall border rounded-md p-3">
          {t("We're confirming your payment. Refresh this page in a moment.")}
        </p>
      )}
      {searchParams.payment === "failed" && !hasAccess && (
        <p className="bg-red-50 border border-red-200 rounded-md p-3">
          {t("Your payment didn't go through. You can try again below.")}
        </p>
      )}

      {!isEnrolled && !isInstructor && searchParams.payment !== "pending" && (
        <div className="flex flex-wrap items-center gap-3">
          <EnrollButton courseId={course.id} price={course.price} />
          {userId && <SaveCourseButton courseId={course.id} initial={!!saved} />}
          <p className="text-muted-foreground">{t(certificateRule)}</p>
        </div>
      )}

      {isEnrolled && !certificate && (
        <div className="max-w-md space-y-2">
          <Progress value={progress.percent} className="h-2.5" aria-hidden="true" />
          <p className="font-bold">{t("{percent}% complete", { percent: progress.percent })}</p>
          {left && <p>{t("Left before your certificate: {list}", { list: left })}</p>}
          {assignmentsWaiting > 0 && <p>{t(assignmentsWaiting === 1 ? "1 assignment is waiting for your instructor to mark it." : "{count} assignments are waiting for your instructor to mark them.", { count: assignmentsWaiting })}</p>}
        </div>
      )}

      {isEnrolled && nextStep && (
        <Link href={nextStep.href} className="self-start">
          <Button size="lg" className="h-auto min-h-14 whitespace-normal py-3 text-left">{t("Continue: {title}", { title: nextStep.title })}</Button>
        </Link>
      )}

      {upcomingClasses.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-extrabold">{t("Live classes")}</h2>
          {upcomingClasses.map((live) => <LiveClassCard key={live.id} live={live} />)}
        </div>
      )}

      {hasAccess && course.announcements.map((item) => (
        <article key={item.id} className="border-l-4 border-shujaa bg-wall rounded-r-lg p-4">
          <h2 className="text-lg font-bold">{item.title}</h2>
          <p className="mt-1 whitespace-pre-wrap">{item.body}</p>
        </article>
      ))}

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{t("About this course")}</h2>
        <ReadText html={cleanHtml(course.description)} />
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{t("What's inside")}</h2>
        <ol className="divide-y border-y">
          {course.sections.map((section, index) => {
            const isDone = section.progress.some((item) => item.isCompleted);
            return (
              <li key={section.id}>
                <Link href={`/courses/${course.id}/sections/${section.id}`} className="flex min-h-14 items-center gap-4 px-1 py-2 hover:bg-wall">
                  <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${isDone ? "bg-green-800 text-white" : "bg-sun"}`}>{isDone ? <Check className="h-5 w-5" /> : index + 1}</span>
                  <span className="font-medium">{(language === "sw" && section.titleSw) || section.title}{isDone && <span className="sr-only"> ({t("Completed")})</span>}</span>
                  {!hasAccess && !isFree && (section.isFree ? <span className="ml-auto rounded-sm bg-sun px-2 py-0.5 text-sm font-bold">{t("Free preview")}</span> : <Lock className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" aria-label={t("Locked")} />)}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {hasAccess && course.quizzes.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-extrabold">{t("Quizzes")}</h2>
          {course.quizzes.map((quiz) => (
            <Link
              key={quiz.id}
              href={`/courses/${course.id}/quizzes/${quiz.id}`}
              className="flex justify-between gap-3 border rounded-md p-3 hover:bg-wall"
            >
              <span className="font-medium">{quiz.title}</span>
              {quiz.attempts.length > 0 ? (
                <span className="text-green-700 font-medium">{t("Passed")}</span>
              ) : (
                <span className="text-muted-foreground">{t("Pass mark {score}%", { score: quiz.passScore ?? DEFAULT_PASS_SCORE })}</span>
              )}
            </Link>
          ))}
        </div>
      )}

      {hasAccess && course.assignments.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-extrabold">{t("Assignments")}</h2>
          {course.assignments.map((assignment) => (
            <Link
              key={assignment.id}
              href={`/courses/${course.id}/assignments/${assignment.id}`}
              className="flex justify-between gap-3 border rounded-md p-3 hover:bg-wall"
            >
              <span className="font-medium">{assignment.title}</span>
              <span className="text-muted-foreground">
                {t({ SUBMITTED: "Handed in", GRADED: "Passed", RETURNED: "Needs changes" }[assignment.submissions[0]?.status as string] || "Not started")}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CourseReviews courseId={course.id} canReview={isEnrolled && !isInstructor} />
        {hasAccess && aiEnabled() && <AITutor courseId={course.id} />}
      </div>
    </main>
  );
};

export default CourseOverview;
