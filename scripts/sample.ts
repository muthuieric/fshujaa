// Adds a finished sample course to the site on your own computer: npm run sample
// It belongs to the admin, so sign up on the site first.
import { copyFileSync, mkdirSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import { quizSchema, toQuestionRows } from "@/lib/quiz";
import { assignment, course, lessons, quiz } from "./sample/first-web-page";

config({ path: [".env.local", ".env"], quiet: true });

const stop = (message: string) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

async function findAdmin() {
  const email = (process.env.ADMIN_EMAILS || "").split(",")[0].trim().toLowerCase();
  const key = process.env.CLERK_SECRET_KEY;
  if (!email || !key) return stop("Add ADMIN_EMAILS and CLERK_SECRET_KEY to .env.local first.");

  const res = await fetch(`${process.env.CLERK_API_URL || "https://api.clerk.com"}/v1/users?email_address=${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!res.ok) return stop(`Clerk refused the request (${res.status}). Check that CLERK_SECRET_KEY is right.`);
  const [user] = (await res.json()) as { id: string }[];
  return user ? user.id : stop(`Nobody has signed up as ${email} yet. Run npm run dev, sign up on the site, then run this again.`);
}

async function main() {
  const url = process.env.DATABASE_URL || "";
  if (!URL.canParse(url) || !["localhost", "127.0.0.1"].includes(new URL(url).hostname)) {
    return stop("This only runs on the database on your own computer. Run npm run setup first.");
  }
  const questions = toQuestionRows(quizSchema.parse(quiz).questions);
  const instructorId = await findAdmin();
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  try {
    if (await db.course.findUnique({ where: { id: course.id } })) {
      console.log("The sample course is already there, so nothing was changed.");
      return;
    }
    const [subCategory, level] = await Promise.all([
      db.subCategory.findFirst({ where: { name: course.subCategory, category: { name: course.category } } }),
      db.level.findUnique({ where: { name: course.level } }),
    ]);
    if (!subCategory || !level) return stop("The categories are missing. Run npm run setup first.");

    // The picture is stored like any uploaded one, so the course can still be edited on the site
    const folder = `images/${course.id}`;
    mkdirSync(`.local-files/${folder}`, { recursive: true });
    copyFileSync("public/web_development.jpg", `.local-files/${folder}/cover.jpg`);

    await db.course.create({
      data: {
        id: course.id,
        title: course.title,
        subtitle: course.subtitle,
        description: course.description,
        imageUrl: `/api/files/${folder}/cover.jpg`,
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
        quizzes: { create: { title: quiz.title, description: quiz.description, passScore: quiz.passScore, isPublished: true, questions: { create: questions } } },
        assignments: { create: { ...assignment, isPublished: true } },
      },
    });
    console.log(`\nAdded "${course.title}".\nRead it at http://localhost:3000/courses/${course.id}/overview\nEdit it at http://localhost:3000/instructor/courses\n`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error("\nCouldn't add the sample course.", err);
  process.exit(1);
});
