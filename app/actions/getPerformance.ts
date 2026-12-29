import { db } from "@/lib/db";

const groupByCourse = (purchases: any[]) => {
  const grouped: { [courseTitle: string]: { total: number; count: number } } = {};

  purchases.forEach((purchase) => {
    const courseTitle = purchase.course?.title || "Untitled course";
    if (!grouped[courseTitle]) grouped[courseTitle] = { total: 0, count: 0 };
    grouped[courseTitle].total += purchase.course?.price || 0;
    grouped[courseTitle].count += 1;
  });

  return grouped;
};

export const getPerformance = async (userId: string) => {
  try {
    const courses = await db.course.findMany({
      where: { instructorId: userId },
      include: {
        purchases: true,
        enrollments: true,
        reviews: true,
        sections: { where: { isPublished: true }, select: { id: true } },
      },
    });

    const purchases = await db.purchase.findMany({
      where: { course: { instructorId: userId } },
      include: { course: true },
    });

    const groupedEarnings = groupByCourse(purchases);
    const data = Object.entries(groupedEarnings).map(([courseTitle, { total, count }]) => ({
      name: courseTitle,
      total,
      count,
    }));

    const totalRevenue = data.reduce((acc, current) => acc + current.total, 0);
    const totalSales = purchases.length;
    const totalEnrollments = courses.reduce((acc, c) => acc + c.enrollments.length, 0);
    const totalReviews = courses.reduce((acc, c) => acc + c.reviews.length, 0);
    const averageRating =
      totalReviews === 0
        ? 0
        : Number(
            (
              courses.reduce((acc, c) => acc + c.reviews.reduce((s, r) => s + r.rating, 0), 0) /
              totalReviews
            ).toFixed(2)
          );

    let completedEnrollments = 0;
    for (const course of courses) {
      const sectionIds = course.sections.map((s) => s.id);
      if (sectionIds.length === 0) continue;
      for (const enr of course.enrollments) {
        const done = await db.progress.count({
          where: { studentId: enr.studentId, isCompleted: true, sectionId: { in: sectionIds } },
        });
        if (done === sectionIds.length) completedEnrollments += 1;
      }
    }
    const completionRate = totalEnrollments === 0 ? 0 : Math.round((completedEnrollments / totalEnrollments) * 100);

    return {
      data,
      totalRevenue,
      totalSales,
      totalEnrollments,
      averageRating,
      totalReviews,
      completionRate,
      completedEnrollments,
    };
  } catch (err) {
    console.log("[getPerformance]", err);
    return {
      data: [],
      totalRevenue: 0,
      totalSales: 0,
      totalEnrollments: 0,
      averageRating: 0,
      totalReviews: 0,
      completionRate: 0,
      completedEnrollments: 0,
    };
  }
};
