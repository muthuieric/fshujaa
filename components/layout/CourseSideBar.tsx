import { getLanguage, getT } from "@/lib/i18n/server";
import { db } from "@/lib/db";
import { Course, Section } from "@prisma/client";
import { getCourseAccess, isFreeCourse } from "@/lib/access";
import { CheckCircle, ClipboardList, Lock } from "lucide-react";
import Link from "next/link";
import { Progress } from "../ui/progress";

interface CourseSideBarProps {
  course: Course & { sections: Section[] };
  /** Null for a visitor who hasn't signed in. */
  studentId: string | null;
}

const CourseSideBar = async ({ course, studentId }: CourseSideBarProps) => {
  const [t, language] = await Promise.all([getT(), getLanguage()]);
  let publishedSections: Section[] = course.sections || [];
  let completedIds = new Set<string>();
  let certificate: any = null;
  let hasAccess = false;
  let quizzes: { id: string; title: string; attempts: { id: string }[] }[] = [];
  try {
    hasAccess = (await getCourseAccess(studentId, course)).hasAccess;
    publishedSections = await db.section.findMany({
      where: { courseId: course.id, isPublished: true },
      orderBy: { position: "asc" },
    });
    const publishedSectionIds = publishedSections.map((section) => section.id);
    const completed = await db.progress.findMany({
      where: { studentId: studentId || "", sectionId: { in: publishedSectionIds }, isCompleted: true },
      select: { sectionId: true },
    });
    completedIds = new Set(completed.map((item) => item.sectionId));
    quizzes = await db.quiz.findMany({
      where: { courseId: course.id, isPublished: true },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        title: true,
        attempts: { where: { studentId: studentId || "", passed: true }, select: { id: true }, take: 1 },
      },
    });
    certificate = await db.certificate.findUnique({
      where: { studentId_courseId: { studentId: studentId || "", courseId: course.id } },
    }).catch(() => null);
  } catch (err) {
    console.log("[CourseSideBar]", err);
  }

  const progressPercentage = publishedSections.length
    ? (completedIds.size / publishedSections.length) * 100
    : 0;

  return (
    <div className="hidden md:flex flex-col h-[calc(100vh-2rem)] sticky top-4">
      <div className="flex flex-col w-64 border-r shadow-md px-3 py-4 text-sm font-medium overflow-y-auto">
        <h1 className="text-lg font-bold text-center mb-4">{course.title}</h1>
        <div className="px-2 space-y-1">
          {studentId && (
            <>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-xs">{t("{percent}% complete", { percent: Math.round(progressPercentage) })}</p>
            </>
          )}
          {certificate && (
            <Link href={`/certificates/verify/${certificate.certificateNo}`} className="block text-xs text-green-700 font-medium underline">
              {t("View certificate")}
            </Link>
          )}
        </div>
        <div className="mt-4 space-y-1">
          <Link href={`/courses/${course.id}/overview`} className="block p-3 rounded-lg hover:bg-[#FFF8EB]">
            {t("Overview")}
          </Link>
          {hasAccess && (
            <Link href={`/courses/${course.id}/discussions`} className="block p-3 rounded-lg hover:bg-[#FFF8EB]">
              {t("Discussions & Q&A")}
            </Link>
          )}
          {publishedSections.map((section) => (
            <Link
              key={section.id}
              href={`/courses/${course.id}/sections/${section.id}`}
              className="flex items-center justify-between gap-2 p-3 rounded-lg hover:bg-[#FFF8EB]"
            >
              {(language === "sw" && section.titleSw) || section.title}
              {completedIds.has(section.id) && <CheckCircle className="h-4 w-4 shrink-0 text-green-700" aria-label={t("Completed")} />}
              {!hasAccess && !(studentId && section.isFree) && !(!studentId && isFreeCourse(course)) && <Lock className="h-4 w-4 shrink-0" aria-label={t("Locked")} />}
            </Link>
          ))}
          {quizzes.map((quiz) => (
            <Link
              key={quiz.id}
              href={`/courses/${course.id}/quizzes/${quiz.id}`}
              className="flex items-center justify-between gap-2 p-3 rounded-lg hover:bg-[#FFF8EB]"
            >
              <span className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 shrink-0" />
                {quiz.title}
              </span>
              {!hasAccess ? (
                <Lock className="h-4 w-4 shrink-0" aria-label={t("Locked")} />
              ) : (
                quiz.attempts.length > 0 && <CheckCircle className="h-4 w-4 shrink-0 text-green-700" aria-label={t("Passed")} />
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseSideBar;