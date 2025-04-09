import { db } from "@/lib/db";
import { clerkClient } from "@clerk/nextjs/server";
import { Course } from "@prisma/client";
import { Gem } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { auth } from "@clerk/nextjs/server";

interface CourseCardProps {
  course: Course & {
    category?: { name: string };
    subCategory?: { name: string };
    sections?: Array<{
      // Make progress optional
      progress?: Array<{
        isCompleted: boolean;
      }>;
      // Add other section fields you need
      id?: string;
      isPublished?: boolean;
      // ... other fields
    }>;
  };
  progress?: number;
  totalSections?: number;
}
const CourseCard = async ({ course }: CourseCardProps) => {
  const { userId } = auth();
  const instructor = await clerkClient.users.getUser(course.instructorId);

  let level;
  if (course.levelId) {
    level = await db.level.findUnique({
      where: {
        id: course.levelId,
      },
    });
  }

  // Calculate progress if user is logged in
  let progress = 0;
  let totalSections = course.sections?.length || 0;
  let completionPercentage = 0;

  if (userId && totalSections > 0) {
    progress = course.sections.reduce((acc, section) => {
      const hasCompleted = section.progress?.some(p => p.isCompleted) || false;
      return hasCompleted ? acc + 1 : acc;
    }, 0);

    completionPercentage = Math.round((progress / totalSections) * 100);
  }

  return (
    <div className="border rounded-lg overflow-hidden w-[320px] hover:shadow-md transition-shadow">
      <Link href={`/courses/${course.id}/overview`}>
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
                {completionPercentage}% complete
              </p>
            </div>
          )}
        </div>
        
        <div className="px-4 py-3 flex flex-col gap-2">
        <h2 className="text-lg font-bold hover:text-[#f97316] line-clamp-2 transition-colors duration-200">
  {course.title}
</h2>
<p className="text-sm text-muted-foreground flex items-center gap-1.5">
  <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full text-xs font-medium">
    {course.category?.name}
  </span>
  <span className="text-muted-foreground/50">•</span>
  <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full text-xs">
    {course.subCategory?.name}
  </span>
</p>
          {userId && totalSections > 0 && (
            <div className="text-sm text-muted-foreground">
              {progress} of {totalSections} sections completed
            </div>
          )}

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
                <span>{level.name}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CourseCard;