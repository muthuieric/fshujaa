import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/api";
import { db } from "@/lib/db";

const HOUR = 60 * 60;
/** How many times one person may do each thing, and in how many seconds. */
const limits = {
  discussion: [30, HOUR],
  report: [20, HOUR],
  review: [20, HOUR],
  "join-group": [10, HOUR],
  contact: [5, HOUR],
  application: [5, 24 * HOUR],
  upload: [60, HOUR],
  checkout: [20, HOUR],
  quiz: [60, HOUR],
  submission: [30, HOUR],
  guardian: [3, 24 * HOUR],
  announcement: [10, HOUR],
  "live-class": [20, HOUR],
} satisfies Record<string, [max: number, seconds: number]>;

/** Counts one more, and says whether that's still within the limit. */
export async function countRequest(key: string, max: number, seconds: number) {
  const period = Math.floor(Date.now() / 1000 / seconds);
  const { count } = await db.rateLimit.upsert({
    where: { key_period: { key, period } },
    update: { count: { increment: 1 } },
    create: { key, period, count: 1, expiresAt: new Date((period + 1) * seconds * 1000) },
  });
  return count <= max;
}

/** Stops the request once someone has done this too often. */
export async function limitRequests(name: keyof typeof limits, who: string) {
  const [max, seconds] = limits[name];
  if (!(await countRequest(`${name}:${who}`, max, seconds))) throw new HttpError(429, "You've done this too many times. Try again later.");
}

/** Tells visitors apart without keeping their address. */
export function visitorKey(req: NextRequest) {
  const address = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHash("sha256").update(address).digest("hex").slice(0, 24);
}
