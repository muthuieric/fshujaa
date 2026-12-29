import { auth, clerkClient } from "@clerk/nextjs/server";
import type { Course, Level } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { isFreeCourse } from "@/lib/access";
import { formatPrice } from "@/lib/formatPrice";
import { getT } from "@/lib/i18n/server";

interface CourseCardProps {
  course: Course & {
    sections: { id: string; progress?: { isCompleted: boolean; studentId: string }[] }[];
    level?: Level | null;
  };
}

/** Small and wide on phones, so several fit on a screen. Taller on bigger screens. */
const CourseCard = async ({ course }: CourseCardProps) => {
  const [t, { userId }, clerk] = await Promise.all([getT(), auth(), clerkClient()]);
  // A deleted account shouldn't take the whole page down
  const instructor = await clerk.users.getUser(course.instructorId).catch(() => null);
  const total = course.sections.length;
  const done = course.sections.filter((section) => section.progress?.some((item) => item.isCompleted && item.studentId === userId)).length;

  return (
    <Link href={`/courses/${course.id}/overview`} className="group flex overflow-hidden rounded-md border bg-card hover:border-paint sm:flex-col">
      <Image
        src={course.imageUrl || "/image_placeholder.webp"}
        alt=""
        width={400}
        height={225}
        sizes="(max-width: 640px) 112px, 400px"
        className="w-28 shrink-0 object-cover sm:aspect-video sm:h-auto sm:w-full"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <h3 className="line-clamp-2 text-[17px] font-bold leading-snug group-hover:underline group-hover:underline-offset-4">{course.title}</h3>
        {instructor?.fullName && <p className="truncate text-sm text-muted-foreground">{instructor.fullName}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-sm">
          <span className="text-muted-foreground">
            {[course.level && t(course.level.name), t(total === 1 ? "1 lesson" : "{count} lessons", { count: total })].filter(Boolean).join(", ")}
          </span>
          <span className={isFreeCourse(course) ? "rounded-sm bg-sun px-2 py-0.5 font-bold" : "font-bold"}>{isFreeCourse(course) ? t("Free") : formatPrice(course.price!)}</span>
        </div>
        {done > 0 && (
          <div className="space-y-1 pt-1">
            <Progress value={(done / total) * 100} className="h-2" aria-hidden="true" />
            <p className="text-sm">{t("{done} of {total} lessons completed", { done, total })}</p>
          </div>
        )}
      </div>
    </Link>
  );
};

export default CourseCard;
