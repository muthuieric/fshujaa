import CourseCard from "@/components/courses/CourseCard";
import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";

const LearningPage = async () => {
  const { userId } = auth();

  if (!userId) {
    return redirect('/sign-in');
  }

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
          include: { progress: { where: { studentId: userId } } },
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
        <h1 className="text-2xl font-bold">My Learning</h1>
        <Link href="/certificates" className="text-sm text-shujaa underline">My certificates</Link>
      </div>
      {dbError ? (
        <div className="mt-7 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">
          Unable to load your learning data because the database is unreachable or not synced with the latest schema. Check your `DATABASE_URL` and run Prisma `db push`/migrations.
        </div>
      ) : coursesWithProgress.length === 0 ? (
        <div className="mt-7 text-muted-foreground">
          You haven&apos;t started any courses yet. Explore courses to begin learning.
        </div>
      ) : (
        <div className="flex flex-wrap gap-7 mt-7">
          {coursesWithProgress.map((course) => {
            const progress = course.sections.reduce((acc: number, section: any) => {
              const hasCompleted = section.progress?.some((p: any) => p.isCompleted) ?? false;
              return hasCompleted ? acc + 1 : acc;
            }, 0);
            const totalSections = course.sections.length;
            return (
              <div key={course.id} className="space-y-1">
                <CourseCard
                  course={course}
                  progress={progress}
                  totalSections={totalSections}
                />
                {course.certificates?.length > 0 && (
                  <Link href={`/certificates/verify/${course.certificates[0].certificateNo}`} className="text-xs text-green-700 font-medium px-1 underline">View certificate</Link>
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