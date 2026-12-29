import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const PAGE_SIZE = 24;
export type CatalogueSearch = { level?: string; price?: string; language?: string; sort?: string; page?: string };

export const cardInclude = (userId: string | null) => ({
  category: { select: { name: true } },
  subCategory: { select: { name: true } },
  level: true,
  sections: {
    where: { isPublished: true },
    // Only this student's own progress
    select: { id: true, progress: { where: { studentId: userId || "" }, select: { isCompleted: true, studentId: true } } },
  },
}) satisfies Prisma.CourseInclude;

const single = (value: unknown) => (typeof value === "string" ? value : "");

export async function getCatalogue(userId: string | null, categoryId: string | null, search: CatalogueSearch) {
  const level = single(search.level);
  const price = single(search.price);
  const sort = single(search.sort);

  const matches = await db.course.findMany({
    where: {
      isPublished: true,
      ...(categoryId ? { categoryId } : {}),
      ...(level ? { levelId: level } : {}),
      ...(price === "free" ? { OR: [{ price: null }, { price: { lte: 0 } }] } : {}),
      ...(price === "paid" ? { price: { gt: 0 } } : {}),
      ...(single(search.language) === "sw" ? { sections: { some: { isPublished: true, descriptionSw: { not: null, notIn: ["", "<p><br></p>"] } } } } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, _count: { select: { enrollments: true } } },
  });

  if (sort === "popular") matches.sort((a, b) => b._count.enrollments - a._count.enrollments);
  if (sort === "rating") {
    const ratings = await db.review.groupBy({ by: ["courseId"], where: { isVisible: true, courseId: { in: matches.map((course) => course.id) } }, _avg: { rating: true } });
    const average = new Map(ratings.map((row) => [row.courseId, row._avg.rating || 0]));
    matches.sort((a, b) => (average.get(b.id) || 0) - (average.get(a.id) || 0));
  }

  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(search.page)) || 1));
  const ids = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((course) => course.id);
  const courses = await db.course.findMany({ where: { id: { in: ids } }, include: cardInclude(userId) });
  courses.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  return { courses, page, pages };
}

/** Popular courses the student hasn't joined, from the subjects they already study when there are any. */
export async function getRecommended(userId: string) {
  const joined = await db.enrollment.findMany({ where: { studentId: userId }, select: { course: { select: { id: true, categoryId: true } } } });
  const base = {
    isPublished: true,
    id: { notIn: joined.map(({ course }) => course.id) },
    instructorId: { not: userId },
    purchases: { none: { customerId: userId } },
  };
  const find = (where: Prisma.CourseWhereInput, take: number) =>
    db.course.findMany({ where, orderBy: { enrollments: { _count: "desc" } }, take, include: cardInclude(userId) });

  const related = joined.length > 0 ? await find({ ...base, categoryId: { in: joined.map(({ course }) => course.categoryId) } }, 3) : [];
  if (related.length === 3) return related;
  const others = await find({ AND: [base, { id: { notIn: related.map((course) => course.id) } }] }, 3 - related.length);
  return [...related, ...others];
}
