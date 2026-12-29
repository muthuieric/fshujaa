import { StaffRole } from "@prisma/client";
import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { roleNames } from "@/lib/permissions";
import { requirePermission } from "@/lib/roles";

const schema = z.object({ email: z.email("Enter a valid email").trim().toLowerCase(), role: z.enum(StaffRole) });

export const POST = (req: NextRequest) =>
  handle("TEAM_POST", async () => {
    const actorId = await requirePermission("team:manage");
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);
    const { email, role } = parsed.data;

    const { data } = await (await clerkClient()).users.getUserList({ emailAddress: [email], limit: 1 });
    // Only a verified address proves the account belongs to that person
    const user = data.find((item) => item.emailAddresses.some((address) => address.emailAddress.toLowerCase() === email && address.verification?.status === "verified"));
    if (!user) return refuse("Nobody has signed up with this email. Ask them to create an account first.", 404);
    if (user.id === actorId) return refuse("You're already the owner", 400);

    await db.$transaction(async (tx) => {
      await tx.staffMember.upsert({ where: { userId: user.id }, update: { role, addedBy: actorId }, create: { userId: user.id, role, addedBy: actorId } });
      await recordAction(actorId, "team.changed", `${user.fullName || email}: ${roleNames[role]}`, tx);
    });
    return NextResponse.json({ ok: true });
  });
