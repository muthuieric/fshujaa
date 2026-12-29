import { clerkClient, auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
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
import { getT } from "@/lib/i18n/server";
import { cleanHtml } from "@/lib/richText";
import { siteUrl } from "@/lib/site";
import { getNextStep } from "@/lib/steps";
import { Button } from "@/components/ui/button";
import ReadText from "@/components/custom/ReadText";
import SectionMenu from "@/components/layout/SectionMenu";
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
  const t = await getT();
  const course = await db.course.findUnique({
    where: {
      id: params.courseId,
      isPublished: true,
    },
    include: {
      sections: {
        where: { isPublished: true },
        orderBy: { position: "asc" },
        select: { id: true, title: true, progress: { where: { studentId: userId || "" }, select: { isCompleted: true } } },
      },
      announcements: { where: { published: true }, orderBy: { createdAt: "desc" }, take: 3 },
      assignments: {
        where: { isPublished: true },
        orderBy: { createdAt: "asc" },
        select: { id: true, title: true, submissions: { where: { studentId: userId || "" }, select: { status: true } } },
      },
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
  const avgRating = course.reviews.length
    ? (course.reviews.reduce((a, r) => a + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;

  return (
    <div className="px-6 py-4 flex flex-col gap-6 text-sm">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <p className="font-medium mt-1">{course.subtitle}</p>
          {avgRating && <p className="text-sm mt-1">{t("Rating: {rating} / 5 ({count} reviews)", { rating: avgRating, count: course.reviews.length })}</p>}
        </div>
        {/* Runs in the browser, so pass only what the menu shows */}
        <SectionMenu course={{ id: course.id, title: course.title, sections: course.sections.map(({ id, title }) => ({ id, title })) }} />
      </div>

      <div className="flex gap-2 items-center">
        <Image
          src={instructor?.imageUrl || "/avatar_placeholder.jpg"}
          alt={instructor?.fullName || "Instructor photo"}
          width={30}
          height={30}
          className="rounded-full"
        />
        <p className="font-bold">{t("Instructor")}:</p>
        <p>{instructor?.fullName || t("Unknown")}</p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="flex gap-2"><p className="font-bold">{t("Level")}:</p><p>{t(level?.name || "All levels")}</p></div>
        <div className="flex gap-2"><p className="font-bold">{t("Price")}:</p><p>{isFree ? t("Free") : formatPrice(course.price!)}</p></div>
        <div className="flex gap-2"><p className="font-bold">{t("Lessons")}:</p><p>{course.sections.length}</p></div>
        {certificate && (
          <Link href={`/certificates/verify/${certificate.certificateNo}`} className="text-green-700 font-medium underline">
            {t("View your certificate")}
          </Link>
        )}
      </div>

      {searchParams.payment === "pending" && !hasAccess && (
        <p className="bg-[#FFF8EB] border rounded p-3">
          {t("We're confirming your payment. Refresh this page in a moment.")}
        </p>
      )}
      {searchParams.payment === "failed" && !hasAccess && (
        <p className="bg-red-50 border border-red-200 rounded p-3">
          {t("Your payment didn't go through. You can try again below.")}
        </p>
      )}

      {!isEnrolled && !isInstructor && searchParams.payment !== "pending" && (
        <div className="flex flex-wrap items-center gap-3">
          <EnrollButton courseId={course.id} price={course.price} />
          {userId && <SaveCourseButton courseId={course.id} initial={!!saved} />}
          <p className="text-muted-foreground">{t(course.quizzes.length > 0
              ? "Complete every lesson and pass every quiz to earn a certificate."
              : "Complete every lesson to earn a certificate.")}</p>
        </div>
      )}

      {isEnrolled && nextStep && (
        <Link href={nextStep.href} className="self-start">
          <Button>{t("Continue: {title}", { title: nextStep.title })}</Button>
        </Link>
      )}

      {upcomingClasses.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-bold">{t("Live classes")}:</p>
          {upcomingClasses.map((live) => <LiveClassCard key={live.id} live={live} />)}
        </div>
      )}

      {hasAccess && course.announcements.map((item) => (
        <article key={item.id} className="border-l-4 border-shujaa bg-[#FFF8EB] rounded-r-lg p-4">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="mt-1 whitespace-pre-wrap">{item.body}</p>
        </article>
      ))}

      <div className="flex flex-col gap-2">
        <p className="font-bold">{t("Description")}:</p>
        <ReadText html={cleanHtml(course.description)} />
      </div>

      {hasAccess && course.quizzes.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-bold">{t("Quizzes")}:</p>
          {course.quizzes.map((quiz) => (
            <Link
              key={quiz.id}
              href={`/courses/${course.id}/quizzes/${quiz.id}`}
              className="flex justify-between gap-3 border rounded-lg p-3 hover:bg-[#FFF8EB]"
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
          <p className="font-bold">{t("Assignments")}:</p>
          {course.assignments.map((assignment) => (
            <Link
              key={assignment.id}
              href={`/courses/${course.id}/assignments/${assignment.id}`}
              className="flex justify-between gap-3 border rounded-lg p-3 hover:bg-[#FFF8EB]"
            >
              <span className="font-medium">{assignment.title}</span>
              <span className="text-muted-foreground">
                {t({ SUBMITTED: "Handed in", GRADED: "Graded", RETURNED: "Needs changes" }[assignment.submissions[0]?.status as string] || "Not started")}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CourseReviews courseId={course.id} canReview={isEnrolled && !isInstructor} />
        {hasAccess && aiEnabled() && <AITutor courseId={course.id} />}
      </div>
    </div>
  );
};

export default CourseOverview;
