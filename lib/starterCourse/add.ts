import type { PrismaClient } from "@prisma/client";
import { quizSchema, toQuestionRows } from "@/lib/quiz";
import { assignment, course, lessons, quiz } from "@/lib/starterCourse/content";

/** Where its picture is stored: like any uploaded one, so the course can still be edited on the site. */
export const starterPicture = `images/${course.id}/cover.jpg`;

/** Publishes the beginner course under one instructor. Null when its category or level doesn't exist. */
export async function addStarterCourse(client: Pick<PrismaClient, "course" | "subCategory" | "level">, instructorId: string, imageUrl: string | null) {
  const [subCategory, level] = await Promise.all([
    client.subCategory.findFirst({ where: { name: course.subCategory, category: { name: course.category } } }),
    client.level.findUnique({ where: { name: course.level } }),
  ]);
  if (!subCategory || !level) return null;

  return client.course.create({
    data: {
      id: course.id,
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      imageUrl,
      price: 0,
      instructorId,
      categoryId: subCategory.categoryId,
      subCategoryId: subCategory.id,
      levelId: level.id,
      isPublished: true,
      reviewStatus: "APPROVED",
      sections: {
        create: lessons.map(({ title, html, practice }, position) => ({ title, description: html, practiceCode: practice, position, isPublished: true })),
      },
      quizzes: {
        create: { title: quiz.title, description: quiz.description, passScore: quiz.passScore, isPublished: true, questions: { create: toQuestionRows(quizSchema.parse(quiz).questions) } },
      },
      assignments: { create: { ...assignment, isPublished: true } },
    },
  });
}
