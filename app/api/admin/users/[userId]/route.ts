import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { roleNames, roles } from "@/lib/permissions";
import { isMainAdmin, requirePermission } from "@/lib/roles";

const schema = z.object({ role: z.enum(roles) });

/** Changes someone's role. */
export const PATCH = (req: NextRequest, props: { params: Promise<{ userId: string }> }) =>
  handle("ADMIN_USERS_PATCH", async () => {
    const actorId = await requirePermission("users:manage");
    const { userId } = await props.params;
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Choose a role", 400);
    const { role } = parsed.data;

    // Stops an admin locking themselves out by accident
    if (userId === actorId) return refuse("Ask another admin to change your role", 400);
    const user = await (await clerkClient()).users.getUser(userId).catch(() => null);
    if (!user) return refuse("Not Found", 404);
    if (isMainAdmin(user)) return refuse("This is a main admin, set with ADMIN_EMAILS", 400);

    const name = user.fullName || user.username || "Student";
    await db.$transaction(async (tx) => {
      if (role === "ADMIN") {
        await tx.staffMember.upsert({ where: { userId }, update: {}, create: { userId, addedBy: actorId } });
      } else {
        await tx.staffMember.deleteMany({ where: { userId } });
      }
      if (role === "INSTRUCTOR") {
        const approved = { status: "APPROVED" as const, note: null, reviewedAt: new Date() };
        const email = user.primaryEmailAddress?.emailAddress || "";
        await tx.instructor.upsert({ where: { userId }, update: approved, create: { userId, name, email, bio: "", ...approved } });
      }
      if (role === "STUDENT") {
        await tx.instructor.updateMany({ where: { userId, status: "APPROVED" }, data: { status: "REJECTED", reviewedAt: new Date() } });
      }
      await recordAction(actorId, "role.changed", `${name}: ${roleNames[role]}`, tx);
    });
    await createNotification({
      userId,
      type: "ANNOUNCEMENT",
      title: "Your role changed",
      body: `You're now: ${roleNames[role]}`,
      link: { ADMIN: "/admin", INSTRUCTOR: "/instructor/courses", STUDENT: "/learning" }[role],
    });
    return NextResponse.json({ ok: true });
  });
