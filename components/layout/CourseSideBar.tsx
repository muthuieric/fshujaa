import { db } from "@/lib/db";
import { Course, Section } from "@prisma/client";
import { getCourseAccess } from "@/lib/access";
import { Lock } from "lucide-react";
import Link from "next/link";
import { Progress } from "../ui/progress";

interface CourseSideBarProps {
  course: Course & { sections: Section[] };
  studentId: string;
}

const CourseSideBar = async ({ course, studentId }: CourseSideBarProps) => {
  let publishedSections: Section[] = course.sections || [];
  let completedSections = 0;
  let certificate: any = null;
  let hasAccess = false;
  try {
    hasAccess = (await getCourseAccess(studentId, course)).hasAccess;
    publishedSections = await db.section.findMany({
      where: { courseId: course.id, isPublished: true },
      orderBy: { position: "asc" },
    });
    const publishedSectionIds = publishedSections.map((section) => section.id);
    completedSections = publishedSectionIds.length
      ? await db.progress.count({
          where: { studentId, sectionId: { in: publishedSectionIds }, isCompleted: true },
        })
      : 0;
    certificate = await db.certificate.findUnique({
      where: { studentId_courseId: { studentId, courseId: course.id } },
    }).catch(() => null);
  } catch (err) {
    console.log("[CourseSideBar]", err);
  }

  const progressPercentage = publishedSections.length
    ? (completedSections / publishedSections.length) * 100
    : 0;

  return (
    <div className="hidden md:flex flex-col h-[calc(100vh-2rem)] sticky top-4">
      <div className="flex flex-col w-64 border-r shadow-md px-3 py-4 text-sm font-medium overflow-y-auto">
        <h1 className="text-lg font-bold text-center mb-4">{course.title}</h1>
        <div className="px-2 space-y-1">
          <Progress value={progressPercentage} className="h-2" />
          <p className="text-xs">{Math.round(progressPercentage)}% completed</p>
          {certificate && (
            <Link href={`/certificates/verify/${certificate.certificateNo}`} className="block text-xs text-green-700 font-medium underline">
              View certificate
            </Link>
          )}
        </div>
        <div className="mt-4 space-y-1">
          <Link href={`/courses/${course.id}/overview`} className="block p-3 rounded-lg hover:bg-[#FFF8EB]">
            Overview
          </Link>
          {hasAccess && (
            <Link href={`/courses/${course.id}/discussions`} className="block p-3 rounded-lg hover:bg-[#FFF8EB]">
              Discussions & Q&A
            </Link>
          )}
          {publishedSections.map((section) => (
            <Link
              key={section.id}
              href={`/courses/${course.id}/sections/${section.id}`}
              className="flex items-center justify-between gap-2 p-3 rounded-lg hover:bg-[#FFF8EB]"
            >
              {section.title}
              {!hasAccess && !section.isFree && <Lock className="h-4 w-4 shrink-0" aria-label="Locked" />}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseSideBar;