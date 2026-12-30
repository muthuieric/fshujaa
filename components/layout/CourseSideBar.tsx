import { getLanguage, getT } from "@/lib/i18n/server";
import { db } from "@/lib/db";
import { Course, Section } from "@prisma/client";
import { getCourseAccess, isFreeCourse } from "@/lib/access";
import { CheckCircle, ClipboardList, FilePenLine, Lock } from "lucide-react";
import Link from "next/link";
import { assignmentSteps, getStepProgress } from "@/lib/steps";
import NavLink from "@/components/layout/NavLink";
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
  let assignments: { id: string; title: string; submissions: { status: string }[] }[] = [];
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
    assignments = await db.assignment.findMany({ ...assignmentSteps(studentId || ""), where: { courseId: course.id, isPublished: true } });
    certificate = await db.certificate.findUnique({
      where: { studentId_courseId: { studentId: studentId || "", courseId: course.id } },
    }).catch(() => null);
  } catch (err) {
    console.log("[CourseSideBar]", err);
  }

  const progress = getStepProgress({
    sections: publishedSections.map(({ id }) => ({ progress: [{ isCompleted: completedIds.has(id) }] })),
    quizzes,
    assignments,
  });

  const item = "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 leading-snug hover:bg-wall";
  const active = "bg-wall font-bold text-rust";
  const lock = <Lock className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" aria-label={t("Locked")} />;

  return (
    <aside className="w-72 shrink-0 border-r max-md:hidden">
      <div className="sticky top-16 max-h-[calc(100vh-4rem)] space-y-5 overflow-y-auto p-4 text-sm">
        <div className="space-y-3 px-3 pt-2">
          <p className="text-lg font-extrabold leading-tight">{course.title}</p>
          {studentId && (
            <div className="space-y-1.5">
              <Progress value={progress.percent} className="h-2" />
              <p>{t("{percent}% complete", { percent: progress.percent })}</p>
            </div>
          )}
          {certificate && (
            <Link href={`/certificates/verify/${certificate.certificateNo}`} className="block font-bold text-green-800 underline underline-offset-4">
              {t("View certificate")}
            </Link>
          )}
        </div>
        <nav aria-label={course.title} className="space-y-0.5">
          <NavLink href={`/courses/${course.id}/overview`} className={item} activeClassName={active}>{t("Overview")}</NavLink>
          {hasAccess && <NavLink href={`/courses/${course.id}/discussions`} className={item} activeClassName={active}>{t("Discussions & Q&A")}</NavLink>}
          <ol className="space-y-0.5 border-t pt-2">
            {publishedSections.map((section, index) => (
              <li key={section.id}>
                <NavLink href={`/courses/${course.id}/sections/${section.id}`} className={item} activeClassName={active}>
                  {completedIds.has(section.id) ? (
                    <CheckCircle className="h-5 w-5 shrink-0 text-green-700" aria-label={t("Completed")} />
                  ) : (
                    <span aria-hidden="true" className="w-5 shrink-0 text-center text-muted-foreground">{index + 1}</span>
                  )}
                  {(language === "sw" && section.titleSw) || section.title}
                  {!hasAccess && !(studentId && section.isFree) && !(!studentId && isFreeCourse(course)) && lock}
                </NavLink>
              </li>
            ))}
          </ol>
          {quizzes.length > 0 && (
            <ul className="space-y-0.5 border-t pt-2">
              {quizzes.map((quiz) => (
                <li key={quiz.id}>
                  <NavLink href={`/courses/${course.id}/quizzes/${quiz.id}`} className={item} activeClassName={active}>
                    {quiz.attempts.length > 0 ? (
                      <CheckCircle className="h-5 w-5 shrink-0 text-green-700" aria-label={t("Passed")} />
                    ) : (
                      <ClipboardList aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />
                    )}
                    {quiz.title}
                    {!hasAccess && lock}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
          {assignments.length > 0 && (
            <ul className="space-y-0.5 border-t pt-2">
              {assignments.map((assignment) => (
                <li key={assignment.id}>
                  <NavLink href={`/courses/${course.id}/assignments/${assignment.id}`} className={item} activeClassName={active}>
                    {assignment.submissions[0]?.status === "GRADED" ? (
                      <CheckCircle className="h-5 w-5 shrink-0 text-green-700" aria-label={t("Passed")} />
                    ) : (
                      <FilePenLine aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />
                    )}
                    {assignment.title}
                    {!hasAccess && lock}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </nav>
      </div>
    </aside>
  );
};

export default CourseSideBar;
