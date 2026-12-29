import { auth, currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { HttpError } from "@/lib/api";
import { db } from "@/lib/db";
import { can, type Permission, type Role } from "@/lib/permissions";

/** The signed-in person's staff role, or null. Looked up once per request. */
export const getRole = cache(async (): Promise<Role | null> => {
  const { userId } = await auth();
  if (!userId) return null;

  const owners = (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((email) => email.trim()).filter(Boolean);
  if (owners.length > 0) {
    const user = await currentUser();
    const isOwner = user?.emailAddresses.some(
      (email) => email.verification?.status === "verified" && owners.includes(email.emailAddress.toLowerCase())
    );
    if (isOwner) return "OWNER";
  }
  return (await db.staffMember.findUnique({ where: { userId }, select: { role: true } }))?.role ?? null;
});

export const hasPermission = async (permission: Permission) => can(await getRole(), permission);

/** For pages: people without the permission see "not found", so they can't tell the page exists. */
export async function requirePage(permission: Permission) {
  if (!(await hasPermission(permission))) notFound();
}

/** For API routes: returns who is asking, or stops the request. */
export async function requirePermission(permission: Permission) {
  const { userId } = await auth();
  if (!userId) throw new HttpError(401, "Unauthorized");
  if (!(await hasPermission(permission))) throw new HttpError(403, "Forbidden");
  return userId;
}

export async function canTeach(userId: string) {
  const instructor = await db.instructor.findUnique({ where: { userId }, select: { status: true } });
  return instructor?.status === "APPROVED" || (await hasPermission("courses:teach"));
}

/** The signed-in user's id if they may teach, otherwise null. */
export async function getInstructorId() {
  const { userId } = await auth();
  return userId && (await canTeach(userId)) ? userId : null;
}
