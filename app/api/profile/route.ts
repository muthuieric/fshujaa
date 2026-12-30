import { randomBytes } from "node:crypto";
import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { asUser } from "@/lib/asUser";
import { profileSchema } from "@/lib/validation";
import { requireReady } from "@/lib/accountSetup";

export const PUT = (req: NextRequest) =>
  handle("PROFILE_PUT", async () => {
    const user = await currentUser();
    if (!user) return refuse("Unauthorized", 401);
    await requireReady(user.id);
    const parsed = profileSchema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);

    const values = {
      name: user.fullName || user.username || "F-Shujaa Student",
      headline: parsed.data.headline || null,
      portfolioUrl: parsed.data.portfolioUrl || null,
      isPublic: parsed.data.isPublic,
    };
    const profile = await asUser(user.id, (tx) =>
      tx.skillsProfile.upsert({
        where: { userId: user.id },
        update: values,
        // Random, so nobody can find profiles by guessing names
        create: { userId: user.id, slug: randomBytes(8).toString("hex"), ...values },
        select: { slug: true, isPublic: true },
      })
    );
    return NextResponse.json(profile);
  });
