// Adds a finished sample course to the site on your own computer: npm run sample
// It belongs to the admin, so sign up on the site first.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import { addStarterCourse, starterPicture } from "@/lib/starterCourse/add";
import { course } from "@/lib/starterCourse/content";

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
  const instructorId = await findAdmin();
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  try {
    if (await db.course.findUnique({ where: { id: course.id } })) {
      console.log("The sample course is already there, so nothing was changed.");
      return;
    }
    mkdirSync(`.local-files/${dirname(starterPicture)}`, { recursive: true });
    copyFileSync("public/web_development.jpg", `.local-files/${starterPicture}`);
    if (!(await addStarterCourse(db, instructorId, `/api/files/${starterPicture}`))) return stop("The categories are missing. Run npm run setup first.");
    console.log(`\nAdded "${course.title}".\nRead it at http://localhost:3000/courses/${course.id}/overview\nEdit it at http://localhost:3000/instructor/courses\n`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error("\nCouldn't add the sample course.", err);
  process.exit(1);
});
