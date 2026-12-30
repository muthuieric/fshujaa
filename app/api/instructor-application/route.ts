import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasPermission } from "@/lib/roles";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

const schema = z.object({
  name: z.string().trim().min(2, "Add your full name").max(120),
  bio: z.string().trim().min(30, "Tell us a little more about your experience").max(3000),
});

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (!user || !email) return new NextResponse("Unauthorized", { status: 401 });
    await limitRequests("application", user.id);
    await requireReady(user.id);

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });

    if (await hasPermission("courses:teach")) return new NextResponse("You can already teach", { status: 400 });

    const data = { ...parsed.data, email, status: "PENDING" as const, note: null };
    await db.instructor.upsert({ where: { userId: user.id }, update: data, create: { userId: user.id, ...data } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("INSTRUCTOR_APPLICATION_POST", err);
  }
}
