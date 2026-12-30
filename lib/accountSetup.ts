import { createHash, randomBytes } from "node:crypto";
import { HttpError } from "@/lib/api";
import { db } from "@/lib/db";

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const createToken = () => randomBytes(24).toString("base64url");

export const isReady = async (userId: string) =>
  !!(await db.accountSetup.findUnique({ where: { userId }, select: { agreedAt: true } }))?.agreedAt;

/**
 * Stops the request until the person has said they're an adult, or a parent or guardian has agreed.
 * Call it wherever something about a student is saved.
 */
export async function requireReady(userId: string) {
  if (!(await isReady(userId))) throw new HttpError(428, "Finish setting up your account first.");
}
