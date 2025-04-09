import CourseCard from "@/components/courses/CourseCard"
import { db } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

const LearningPage = async () => {
  const { userId } = auth()

  if (!userId) {
    return redirect('/sign-in')
  }

  // Get courses where user has made progress
  const coursesWithProgress = await db.course.findMany({
    where: {
      isPublished: true,
      sections: {
        some: {
          progress: {
            some: {
              studentId: userId,
              isCompleted: true // Or remove this to include any progress
            }
          }
        }
      }
    },
    include: {
      category: true,
      subCategory: true,
      sections: {
        where: {
          isPublished: true,
        },
        include: {
          progress: {
            where: {
              studentId: userId
            }
          }
        }
      }
    }
  })

  return (
    <div className="px-4 py-6 md:mt-5 md:px-10 xl:px-16">
      <h1 className="text-2xl font-bold">
        My Learning
      </h1>
      {coursesWithProgress.length === 0 ? (
        <div className="mt-7 text-muted-foreground">
          {"You haven't started any courses yet. Explore courses to begin learning."}
        </div>
      ) : (
        <div className="flex flex-wrap gap-7 mt-7">
          {coursesWithProgress.map((course) => (
            <CourseCard 
              key={course.id} 
              course={course} 
              progress={course.sections
                .flatMap(s => s.progress)
                .reduce((acc, p) => acc + (p.isCompleted ? 1 : 0), 0)}
              totalSections={course.sections.length}
              href={`/mylearning/${course.id}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default LearningPage