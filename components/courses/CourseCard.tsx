// components/courses/CourseCard.tsx
import { getT } from "@/lib/i18n/server";
import { db } from "@/lib/db";
import { clerkClient } from "@clerk/nextjs/server";
import { Course, Level } from "@prisma/client";
import { isFreeCourse } from "@/lib/access";
import { formatPrice } from "@/lib/formatPrice";
import { Gem } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { auth } from "@clerk/nextjs/server";

interface CourseCardProps {
  course: Course & {
    category: { name: string } | null;
    subCategory: { name: string } | null;
    sections: Array<{
      id: string;
      progress?: Array<{
        isCompleted: boolean;
        studentId: string;
      }>;
    }>;
    level?: Level | null;
  };
  progress?: number; // Optional progress count
  totalSections?: number; // Optional total sections
  href?: string; // Optional custom href
}

const CourseCard = async ({ course, progress, totalSections, href = `/courses/${course.id}/overview` }: CourseCardProps) => {
  const t = await getT();
  const { userId } = await auth();
  // A deleted Clerk account shouldn't take the whole page down
  const instructor = await (await clerkClient()).users.getUser(course.instructorId).catch(() => null);

  let level: Level | null = null;
  if (course.levelId) {
    level = await db.level.findUnique({
      where: { id: course.levelId },
    });
  }

  // Calculate progress if not provided
  let calculatedProgress = progress ?? 0;
  let calculatedTotalSections = totalSections ?? course.sections?.length ?? 0;
  let completionPercentage = 0;

  if (userId && calculatedTotalSections > 0 && !progress) {
    calculatedProgress = course.sections.reduce((acc, section) => {
      const hasCompleted = section.progress?.some(p => p.isCompleted && p.studentId === userId) ?? false;
      return hasCompleted ? acc + 1 : acc;
    }, 0);
    completionPercentage = Math.round((calculatedProgress / calculatedTotalSections) * 100);
  } else if (calculatedTotalSections > 0 && progress !== undefined) {
    completionPercentage = Math.round((calculatedProgress / calculatedTotalSections) * 100);
  }

  return (
    <div className="border rounded-lg overflow-hidden w-[320px] hover:shadow-md transition-shadow">
      <Link href={href}>
        <div className="relative">
          <Image
            src={course.imageUrl || "/image_placeholder.webp"}
            alt={course.title}
            width={320}
            height={180}
            className="w-[320px] h-[180px] object-cover"
            priority={false}
          />
          {completionPercentage > 0 && (
            <div className="absolute bottom-0 left-0 right-0 bg-background/80 p-2">
              <Progress value={completionPercentage} className="h-2" />
              <p className="text-xs text-center mt-1">
                {t("{percent}% complete", { percent: completionPercentage })}
              </p>
            </div>
          )}
        </div>
        
        <div className="px-4 py-3 flex flex-col gap-2">
          <h2 className="text-lg font-bold hover:text-[#f97316] line-clamp-2 transition-colors duration-200">
            {course.title}
          </h2>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            {course.category?.name && (
              <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full text-xs font-medium">
                {t(course.category.name)}
              </span>
            )}
            {course.subCategory?.name && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full text-xs">
                  {course.subCategory.name}
                </span>
              </>
            )}
          </p>
          {userId && calculatedTotalSections > 0 && (
            <div className="text-sm text-muted-foreground">
              {t("{done} of {total} lessons completed", { done: calculatedProgress, total: calculatedTotalSections })}
            </div>
          )}

          <p className="text-sm font-semibold">
            {isFreeCourse(course) ? t("Free") : formatPrice(course.price!)}
          </p>

          <div className="flex justify-between items-center mt-2">
            {instructor && (
              <div className="flex gap-2 items-center">
                <Image
                  src={instructor.imageUrl || "/avatar_placeholder.jpg"}
                  alt={instructor.fullName || "Instructor"}
                  width={24}
                  height={24}
                  className="rounded-full"
                />
                <span className="text-sm line-clamp-1">
                  {instructor.fullName}
                </span>
              </div>
            )}

            {level && (
              <div className="flex gap-1 items-center text-sm">
                <Gem size={16} />
                <span>{t(level.name)}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CourseCard;