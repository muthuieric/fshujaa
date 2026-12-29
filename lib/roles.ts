import { auth, currentUser, type User } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { HttpError } from "@/lib/api";
import { db } from "@/lib/db";
import { can, type Permission, type Role } from "@/lib/permissions";

export const mainAdminEmails = () => (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((email) => email.trim()).filter(Boolean);

/** Main admins are named in ADMIN_EMAILS. Only an address they've verified counts. */
export const isMainAdmin = (user: Pick<User, "emailAddresses"> | null) => {
  const emails = mainAdminEmails();
  return !!user?.emailAddresses.some((email) => email.verification?.status === "verified" && emails.includes(email.emailAddress.toLowerCase()));
};

/** Admin, instructor or student for whoever is signed in, otherwise null. Looked up once per request. */
export const getRole = cache(async (): Promise<Role | null> => {
  const { userId } = await auth();
  if (!userId) return null;

  const [staff, instructor] = await Promise.all([
    db.staffMember.findUnique({ where: { userId }, select: { userId: true } }),
    db.instructor.findUnique({ where: { userId }, select: { status: true } }),
  ]);
  if (staff || (mainAdminEmails().length > 0 && isMainAdmin(await currentUser()))) return "ADMIN";
  return instructor?.status === "APPROVED" ? "INSTRUCTOR" : "STUDENT";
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

/** The signed-in user's id if they may teach, otherwise null. */
export async function getInstructorId() {
  const { userId } = await auth();
  return userId && (await hasPermission("courses:teach")) ? userId : null;
}
