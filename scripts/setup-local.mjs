// Prepares F-Shujaa on your own computer: npm run setup
// Safe to run again. It never touches the live database or your .env file.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { parse } from "dotenv";

const DATABASE_URL = "postgresql://postgres@localhost:5433/fshujaa";
const local = { DATABASE_URL, DATABASE_URL_UNPOOLED: DATABASE_URL, NEXT_PUBLIC_LOCAL_FILES: "true" };

const stop = (message) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};
const read = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");
const run = (command, args) => {
  const { status } = spawnSync(command, args, { stdio: "inherit", env: { ...process.env, ...local } });
  if (status !== 0) stop(`This step failed: ${command} ${args.join(" ")}`);
};

// 1. Docker
if (spawnSync("docker", ["compose", "version"]).status !== 0) {
  stop("Docker with Compose isn't installed. Follow https://docs.docker.com/engine/install/ubuntu/ and run this again.");
}
const docker = spawnSync("docker", ["info"], { encoding: "utf8" });
if (docker.status !== 0) {
  stop(
    /permission denied/i.test(docker.stderr)
      ? "Your user can't use Docker yet. Run this, then restart your computer:\n  sudo usermod -aG docker $USER"
      : "Docker isn't running. Start it, then run this again:\n  sudo systemctl start docker"
  );
}

// 2. Settings. Next.js reads .env.local before .env, so .env stays as it is
let text = read(".env.local");
for (const [name, value] of Object.entries(local)) {
  if (parse(text)[name] === value) continue;
  text = text.replace(new RegExp(`^(\\s*(?:export\\s+)?${name}\\s*=)`, "gm"), "# Replaced by npm run setup: $1");
  text = `${text.trimEnd()}\n${name}="${value}"\n`.trimStart();
}
let settings = { ...parse(read(".env")), ...parse(text) };
if (!settings.ADMIN_EMAILS && process.stdin.isTTY) {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const email = (await prompt.question("The email you'll sign in with (it becomes the admin): ")).trim();
  prompt.close();
  if (/^[^\s@"]+@[^\s@"]+\.[^\s@"]+$/.test(email)) text += `ADMIN_EMAILS="${email}"\n`;
}
writeFileSync(".env.local", text);
settings = { ...parse(read(".env")), ...parse(text) };

// 3. Database, tables, then categories and levels
run("docker", ["compose", "up", "-d", "--wait"]);
run("npx", ["prisma", "migrate", "deploy"]);
run("npx", ["tsx", "scripts/seed.ts"]);

const missing = ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY", "ADMIN_EMAILS"].filter((name) => !settings[name]);
console.log("\nThe database is ready.");
if (missing.length > 0) {
  console.log(`\nAdd these to .env.local first: ${missing.join(", ")}`);
  if (missing.some((name) => name.includes("CLERK"))) console.log("The Clerk keys are at https://dashboard.clerk.com under API keys. Use the development ones.");
}
console.log("\nStart the site with: npm run dev\nThen open http://localhost:3000\n");
