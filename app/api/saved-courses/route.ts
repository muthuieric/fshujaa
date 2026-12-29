import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { asUser } from "@/lib/asUser";
import { db } from "@/lib/db";

const schema = z.object({ courseId: z.string().min(1), isSaved: z.boolean() });

export const PUT = (req: NextRequest) =>
  handle("SAVED_COURSES_PUT", async () => {
    const { userId } = await auth();
    if (!userId) return refuse("Unauthorized", 401);
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse("Invalid request", 400);

    const { courseId, isSaved } = parsed.data;
    if (!isSaved) {
      await asUser(userId, (tx) => tx.savedCourse.deleteMany({ where: { studentId: userId, courseId } }));
      return NextResponse.json({ isSaved });
    }
    if (!(await db.course.findUnique({ where: { id: courseId, isPublished: true }, select: { id: true } }))) return refuse("Not Found", 404);
    await asUser(userId, (tx) => tx.savedCourse.createMany({ data: [{ studentId: userId, courseId }], skipDuplicates: true }));
    return NextResponse.json({ isSaved });
  });
