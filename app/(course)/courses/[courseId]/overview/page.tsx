import { clerkClient, auth } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import EnrollButton from "@/components/courses/EnrollButton";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/formatPrice";
import { issueCertificateIfEligible } from "@/lib/learning";
import { DEFAULT_PASS_SCORE } from "@/lib/quiz";
import ReadText from "@/components/custom/ReadText";
import SectionMenu from "@/components/layout/SectionMenu";
import CourseReviews from "@/components/reviews/CourseReviews";
import AITutor from "@/components/ai/AITutor";

const CourseOverview = async ({
  params,
  searchParams,
}: {
  params: { courseId: string };
  searchParams: { payment?: string };
}) => {
  const { userId } = auth();
  const course = await db.course.findUnique({
    where: {
      id: params.courseId,
      isPublished: true,
    },
    include: {
      sections: {
        where: { isPublished: true },
        orderBy: { position: "asc" },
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
  const instructor = await clerkClient().users.getUser(course.instructorId).catch(() => null);
  const level = course.levelId ? await db.level.findUnique({ where: { id: course.levelId } }) : null;
  const { isFree, isInstructor, isEnrolled, hasAccess } = await getCourseAccess(userId, course);
  // Also issues one here, in case the last requirement was removed by the instructor
  const certificate = userId
    ? (await db.certificate.findUnique({ where: { studentId_courseId: { studentId: userId, courseId: course.id } } })) ||
      (isEnrolled ? await issueCertificateIfEligible(userId, course.id) : null)
    : null;
  const avgRating = course.reviews.length
    ? (course.reviews.reduce((a, r) => a + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;

  return (
    <div className="px-6 py-4 flex flex-col gap-6 text-sm">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <p className="font-medium mt-1">{course.subtitle}</p>
          {avgRating && <p className="text-sm mt-1">Rating: {avgRating} / 5 ({course.reviews.length} reviews)</p>}
        </div>
        <SectionMenu course={course} />
      </div>

      <div className="flex gap-2 items-center">
        <Image
          src={instructor?.imageUrl || "/avatar_placeholder.jpg"}
          alt={instructor?.fullName || "Instructor photo"}
          width={30}
          height={30}
          className="rounded-full"
        />
        <p className="font-bold">Instructor:</p>
        <p>{instructor?.fullName || "Unknown"}</p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="flex gap-2"><p className="font-bold">Level:</p><p>{level?.name || "All levels"}</p></div>
        <div className="flex gap-2"><p className="font-bold">Price:</p><p>{isFree ? "Free" : formatPrice(course.price!)}</p></div>
        <div className="flex gap-2"><p className="font-bold">Lessons:</p><p>{course.sections.length}</p></div>
        {certificate && (
          <Link href={`/certificates/verify/${certificate.certificateNo}`} className="text-green-700 font-medium underline">
            View your certificate
          </Link>
        )}
      </div>

      {searchParams.payment === "pending" && !hasAccess && (
        <p className="bg-[#FFF8EB] border rounded p-3">
          We&apos;re confirming your payment. Refresh this page in a moment.
        </p>
      )}
      {searchParams.payment === "failed" && !hasAccess && (
        <p className="bg-red-50 border border-red-200 rounded p-3">
          Your payment didn&apos;t go through. You can try again below.
        </p>
      )}

      {!isEnrolled && !isInstructor && searchParams.payment !== "pending" && (
        <div className="flex flex-wrap items-center gap-3">
          <EnrollButton courseId={course.id} price={course.price} />
          <p className="text-muted-foreground">{course.quizzes.length > 0
              ? "Complete every lesson and pass every quiz to earn a certificate."
              : "Complete every lesson to earn a certificate."}</p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <p className="font-bold">Description:</p>
        <ReadText value={course.description!} />
      </div>

      {hasAccess && course.quizzes.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-bold">Quizzes:</p>
          {course.quizzes.map((quiz) => (
            <Link
              key={quiz.id}
              href={`/courses/${course.id}/quizzes/${quiz.id}`}
              className="flex justify-between gap-3 border rounded-lg p-3 hover:bg-[#FFF8EB]"
            >
              <span className="font-medium">{quiz.title}</span>
              {quiz.attempts.length > 0 ? (
                <span className="text-green-700 font-medium">Passed</span>
              ) : (
                <span className="text-muted-foreground">Pass mark {quiz.passScore ?? DEFAULT_PASS_SCORE}%</span>
              )}
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CourseReviews courseId={course.id} canReview={isEnrolled && !isInstructor} />
        {hasAccess && <AITutor courseId={course.id} />}
      </div>
    </div>
  );
};

export default CourseOverview;
