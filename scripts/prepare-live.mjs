// Runs before every build on Vercel. On the live site it brings the database up to date first.
// If that fails, the build stops and visitors keep the version they already have.
import { spawnSync } from "node:child_process";

const { VERCEL_ENV, DATABASE_URL, DATABASE_URL_UNPOOLED } = process.env;

const run = (args) => {
  const { status } = spawnSync("npx", args, { stdio: "inherit" });
  if (status !== 0) {
    console.error(`\nThe database couldn't be prepared: npx ${args.join(" ")}`);
    process.exit(1);
  }
};

if (VERCEL_ENV !== "production") {
  console.log("Not the live site, so the database is left alone.");
} else if (!DATABASE_URL || !DATABASE_URL_UNPOOLED) {
  // Neon sets both. Without them this may be another project, or an old database we shouldn't change.
  console.log("No Neon database is connected to this project, so nothing was changed.");
} else {
  run(["prisma", "migrate", "deploy"]);
  // Adds the starting categories and levels to an empty database only
  run(["tsx", "scripts/seed.ts"]);
  // Fills the site with sample courses the first time, once the admin has an account
  run(["tsx", "scripts/sample.ts"]);
}
