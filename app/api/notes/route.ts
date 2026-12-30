import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { handle, refuse } from "@/lib/api";
import { asUser } from "@/lib/asUser";
import { db } from "@/lib/db";
import { noteSchema } from "@/lib/validation";
import { requireReady } from "@/lib/accountSetup";

export const PUT = (req: NextRequest) =>
  handle("NOTES_PUT", async () => {
    const { userId } = await auth();
    if (!userId) return refuse("Unauthorized", 401);
    await requireReady(userId);
    const parsed = noteSchema.safeParse(await req.json());
    if (!parsed.success) return refuse("Notes can be up to 10,000 characters", 400);

    const { sectionId, body } = parsed.data;
    const section = await db.section.findUnique({ where: { id: sectionId }, select: { courseId: true } });
    if (!section || !(await getCourseWithAccess(userId, section.courseId))?.hasAccess) return refuse("Not Found", 404);

    const key = { studentId: userId, sectionId };
    await asUser(userId, async (tx) => {
      if (body) await tx.lessonNote.upsert({ where: { studentId_sectionId: key }, update: { body }, create: { ...key, body } });
      else await tx.lessonNote.deleteMany({ where: key });
    });
    return NextResponse.json({ ok: true });
  });
