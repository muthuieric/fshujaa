// Fills the site with sample courses and items: npm run sample
// They belong to the admin, so sign up on the site first.
// The live site runs this once by itself, as part of scripts/prepare-live.mjs.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import { mainAdminEmails } from "@/lib/adminEmails";
import { addCourse, addSampleData } from "@/lib/sampleData/add";
import { laterCourses } from "@/lib/sampleData/courses";

config({ path: [".env.local", ".env"], quiet: true });

const isLive = process.env.VERCEL_ENV === "production";

type ClerkUser = { id: string; email_addresses?: { email_address: string; verification?: { status: string } | null }[] };

/** The first main admin who has signed up with an address they've confirmed. */
async function findAdmin() {
  const key = process.env.CLERK_SECRET_KEY;
  const emails = mainAdminEmails();
  if (emails.length === 0 || !key) throw new Error("ADMIN_EMAILS and CLERK_SECRET_KEY aren't both set.");

  for (const email of emails) {
    const res = await fetch(`${process.env.CLERK_API_URL || "https://api.clerk.com"}/v1/users?email_address=${encodeURIComponent(email)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) throw new Error(`Clerk refused the request (${res.status}). Check that CLERK_SECRET_KEY is right.`);
    const user = ((await res.json()) as ClerkUser[]).find((item) =>
      item.email_addresses?.some((address) => address.email_address.toLowerCase() === email && address.verification?.status === "verified")
    );
    if (user) return user.id;
  }
  throw new Error("Nobody has signed up with an email in ADMIN_EMAILS yet. Sign up on the site, then run this again.");
}

/** Courses written since the first time. Each is added once, and none after the admin has removed the sample data. */
async function addLaterCourses(db: PrismaClient) {
  const log = await db.auditLog.findMany({ where: { action: { in: ["sample.added", "sample.removed"] } }, select: { action: true, detail: true } });
  if (log.some((entry) => entry.action === "sample.removed")) return console.log("The sample data was removed, so nothing was added.");

  for (const item of laterCourses) {
    const detail = `Course: ${item.course.title}`;
    if (log.some((entry) => entry.detail === detail)) continue;
    const adminId = await findAdmin();
    await addCourse(db, adminId, item);
    await db.auditLog.create({ data: { actorId: adminId, action: "sample.added", detail } });
    console.log(`Added "${item.course.title}".`);
  }
}

async function main() {
  const url = process.env.DATABASE_URL || "";
  if (!isLive && (!URL.canParse(url) || !["localhost", "127.0.0.1"].includes(new URL(url).hostname))) {
    throw new Error("This only runs on the database on your own computer. Run npm run setup first.");
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    // Once is enough on the live site: anything the admin removes should stay removed
    if (isLive && (await db.auditLog.count({ where: { action: { in: ["sample.added", "sample.removed"] } } })) > 0) {
      await addLaterCourses(db);
      return;
    }
    const adminId = await findAdmin();
    await addSampleData(db, adminId);
    if (isLive) {
      const details = ["Sample courses and items, when the site was deployed", ...laterCourses.map((item) => `Course: ${item.course.title}`)];
      await db.auditLog.createMany({ data: details.map((detail) => ({ actorId: adminId, action: "sample.added", detail })) });
    }
    console.log("Sample data added. See it under Courses, or remove it under Admin, Courses.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(`\nNo sample data was added. ${err instanceof Error ? err.message : err}\n`);
  // The live site works without it, so it mustn't stop a deployment
  process.exit(isLive ? 0 : 1);
});
