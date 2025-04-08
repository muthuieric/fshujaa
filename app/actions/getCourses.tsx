import { db } from "@/lib/db"
import { Course } from "@prisma/client"

const getCoursesByCategory = async (categoryId: string | null) => {
  const whereClause: any = {
    ...(categoryId ? { categoryId, isPublished: true } : { isPublished: true }),
  }
  
  const courses = await db.course.findMany({
    where: whereClause,
    include: {
      category: {
        select: {
          name: true
        }
      },
      subCategory: {
        select: {
          name: true
        }
      },
      sections: {
        where: {
          isPublished: true,
        },
        include: {
          progress: true
        }
      },
      level: true
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  return courses
}

export default getCoursesByCategory

// import { db } from "@/lib/db"
// import { Course } from "@prisma/client"

// const getCoursesByCategory = async (categoryId: string | null): Promise<Course[]> => {
//   const whereClause: any = {
//     ...(categoryId ? { categoryId, isPublished: true } : { isPublished: true }),
//   }
//   const courses = await db.course.findMany({
//     where: whereClause,
//     include: {
//       category: true,
//       subCategory: true,
//       level: true,
//       sections: {
//         where: {
//           isPublished: true,
//         }
//       },
//     },
//     orderBy: {
//       createdAt: "desc",
//     },
//   })

//   return courses
// }

// export default getCoursesByCategory