import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { isAdmin } from "@/lib/roles";

const schema = z.object({ status: z.enum(["APPROVED", "REJECTED"]), note: z.string().trim().max(2000).optional() });

export async function PATCH(req: NextRequest, props: { params: Promise<{ userId: string }> }) {
  const params = await props.params;
  try {
    if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid request", { status: 400 });

    const { status, note } = parsed.data;
    const { count } = await db.instructor.updateMany({
      where: { userId: params.userId },
      data: { status, note: note || null, reviewedAt: new Date() },
    });
    if (count === 0) return new NextResponse("Not Found", { status: 404 });

    const approved = status === "APPROVED";
    await createNotification({
      userId: params.userId,
      type: "ANNOUNCEMENT",
      title: approved ? "You can now teach on F-Shujaa" : "Your instructor application",
      body: approved ? "Your application was approved. Create your first course." : note || "Your application wasn't approved this time.",
      link: approved ? "/instructor/courses" : "/teach",
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[ADMIN_INSTRUCTORS_PATCH]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
