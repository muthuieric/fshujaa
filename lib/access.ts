import { db } from "@/lib/db";

type PricedCourse = { id: string; instructorId: string; price: number | null };

/** A course with no price, or a price of 0, is free. */
export const isFreeCourse = (course: { price: number | null }) => !course.price || course.price <= 0;

export async function getCourseAccess(userId: string | null, course: PricedCourse) {
  const isFree = isFreeCourse(course);
  const isInstructor = !!userId && course.instructorId === userId;

  if (!userId) return { isFree, isInstructor, isEnrolled: false, hasAccess: false };

  const [purchase, enrollment] = await Promise.all([
    db.purchase.findUnique({
      where: { customerId_courseId: { customerId: userId, courseId: course.id } },
      select: { id: true },
    }),
    db.enrollment.findUnique({
      where: { studentId_courseId: { studentId: userId, courseId: course.id } },
      select: { id: true },
    }),
  ]);
  const isEnrolled = !!purchase || !!enrollment;

  return { isFree, isInstructor, isEnrolled, hasAccess: isFree || isInstructor || isEnrolled };
}

/** Looks a course up for an API route. Students only see published courses. */
export async function getCourseWithAccess(userId: string, courseId: string) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    select: { id: true, title: true, instructorId: true, price: true, isPublished: true },
  });
  if (!course || (!course.isPublished && course.instructorId !== userId)) return null;

  return { course, ...(await getCourseAccess(userId, course)) };
}
