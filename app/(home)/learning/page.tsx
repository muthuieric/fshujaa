// app/(main)/mylearning/page.tsx
import CourseCard from "@/components/courses/CourseCard";
import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const LearningPage = async () => {
  const { userId } = auth();

  if (!userId) {
    return redirect('/sign-in');
  }

  const coursesWithProgress = await db.course.findMany({
    where: {
      isPublished: true,
      sections: {
        some: {
          progress: {
            some: {
              studentId: userId,
            },
          },
        },
      },
    },
    include: {
      category: true,
      subCategory: true,
      level: true,
      sections: {
        where: {
          isPublished: true,
        },
        include: {
          progress: {
            where: {
              studentId: userId,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <div className="px-4 py-6 md:mt-5 md:px-10 xl:px-16">
      <h1 className="text-2xl font-bold">
        My Learning
      </h1>
      {coursesWithProgress.length === 0 ? (
        <div className="mt-7 text-muted-foreground">
          You haven&apos;t started any courses yet. Explore courses to begin learning.
        </div>
      ) : (
        <div className="flex flex-wrap gap-7 mt-7">
          {coursesWithProgress.map((course) => {
            const progress = course.sections.reduce((acc, section) => {
              const hasCompleted = section.progress?.some(p => p.isCompleted) ?? false;
              return hasCompleted ? acc + 1 : acc;
            }, 0);
            const totalSections = course.sections.length;

            return (
              <CourseCard
                key={course.id}
                course={course}
                progress={progress}
                totalSections={totalSections}
                // href={`/mylearning/${course.id}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LearningPage;