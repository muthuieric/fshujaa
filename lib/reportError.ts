import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { channels, sendEmail } from "@/lib/messaging";
import { countRequest } from "@/lib/rateLimit";
import { mainAdminEmails } from "@/lib/adminEmails";
import { siteUrl } from "@/lib/site";

const HOUR = 60 * 60 * 1000;
const lastAlert = new Map<string, number>();

/** The useful part of an error, without email addresses. Database errors put their reason on the last line. */
export function describeError(err: unknown) {
  if (!(err instanceof Error)) return "Unknown error";
  const lines = err.message.split("\n").map((line) => line.trim()).filter(Boolean);
  const code = "code" in err ? ` ${String(err.code)}` : "";
  return `${err.name}${code}: ${lines[lines.length - 1] || ""}`.replace(/[^\s@<>"']+@[^\s@<>"']+/g, "[email]").slice(0, 500);
}

/** Keeps an unexpected failure for /admin/errors and emails the main admins, at most once an hour per place. */
export async function reportError(source: string, reference: string, err: unknown) {
  const message = describeError(err);
  await db.errorLog.create({ data: { id: `${reference}-${randomUUID().slice(0, 4)}`, source, message } }).catch(() => {});

  if (!channels().email || mainAdminEmails().length === 0) return;
  // Checked in memory first, because the database may be what's broken
  if (Date.now() - (lastAlert.get(source) || 0) < HOUR) return;
  lastAlert.set(source, Date.now());
  if (!(await countRequest(`alert:${source}`, 1, HOUR / 1000).catch(() => true))) return;

  await sendEmail({
    to: mainAdminEmails(),
    subject: `F-Shujaa: something failed in ${source}`,
    text: `${message}\n\nReference: ${reference}\nSee all errors: ${siteUrl()}/admin/errors\n\nYou'll get at most one email an hour about this.`,
    idempotencyKey: `alert-${source}-${Math.floor(Date.now() / HOUR)}`.slice(0, 250),
  }).catch((failure) => console.error("[reportError] Couldn't send the alert", failure));
}
