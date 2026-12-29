import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

/** Admins are listed by email in ADMIN_EMAILS, separated by commas. */
export async function isAdmin() {
  const admins = (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((email) => email.trim()).filter(Boolean);
  if (admins.length === 0) return false;

  const user = await currentUser();
  return !!user?.emailAddresses.some(
    (email) => email.verification?.status === "verified" && admins.includes(email.emailAddress.toLowerCase())
  );
}

export async function canTeach(userId: string) {
  const instructor = await db.instructor.findUnique({ where: { userId }, select: { status: true } });
  return instructor?.status === "APPROVED" || (await isAdmin());
}

/** The signed-in user's id if they may teach, otherwise null. */
export async function getInstructorId() {
  const { userId } = await auth();
  return userId && (await canTeach(userId)) ? userId : null;
}
