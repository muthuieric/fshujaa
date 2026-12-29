import CourseCard from "@/components/courses/CourseCard";
import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import { getNextStep } from "@/lib/steps";
import Link from "next/link";
import { redirect } from "next/navigation";

const LearningPage = async () => {
  const { userId } = await auth();

  if (!userId) {
    return redirect('/sign-in');
  }

  const t = await getT();

  let coursesWithProgress: any[] = [];
  let dbError = false;
  try {
    coursesWithProgress = await db.course.findMany({
      where: {
        isPublished: true,
        OR: [
          { enrollments: { some: { studentId: userId } } },
          { purchases: { some: { customerId: userId } } },
          { sections: { some: { progress: { some: { studentId: userId } } } } },
        ],
      },
      include: {
        category: true,
        subCategory: true,
        level: true,
        certificates: { where: { studentId: userId } },
        sections: {
          where: { isPublished: true },
          orderBy: { position: 'asc' },
          include: { progress: { where: { studentId: userId } } },
        },
        quizzes: {
          where: { isPublished: true },
          orderBy: { createdAt: 'asc' },
          select: { id: true, title: true, attempts: { where: { studentId: userId, passed: true }, select: { id: true }, take: 1 } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  } catch (err) {
    console.log("[LearningPage]", err);
    dbError = true;
  }

  return (
    <div className="px-4 py-6 md:mt-5 md:px-10 xl:px-16">
      <div className="flex justify-between items-center gap-3">
        <h1 className="text-2xl font-bold">{t("My Learning")}</h1>
        <div className="flex flex-wrap gap-4 text-sm underline">
          <Link href="/certificates">{t("My certificates")}</Link>
          <Link href="/offline">{t("Offline lessons")}</Link>
          <Link href="/settings/reminders">{t("Reminders")}</Link>
          <Link href="/settings/account">{t("Privacy and data")}</Link>
        </div>
      </div>
      {dbError ? (
        <div className="mt-7 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">
          {t("We couldn't load your courses. Please try again in a moment.")}
        </div>
      ) : coursesWithProgress.length === 0 ? (
        <div className="mt-7 text-muted-foreground">
          {t("You haven't started any courses yet. Explore courses to begin learning.")}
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
    </div>
  );
};

export default LearningPage;