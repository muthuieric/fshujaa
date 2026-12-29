import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { summarizeText } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { sectionId, courseId } = await req.json();
    if (!sectionId && !courseId) return new NextResponse("Missing id", { status: 400 });

    if (sectionId) {
      const section = await db.section.findUnique({ where: { id: sectionId } });
      if (!section) return new NextResponse("Not found", { status: 404 });
      if (!(await getCourseWithAccess(userId, section.courseId))?.hasAccess) return new NextResponse("Forbidden", { status: 403 });
      const source = [section.title, section.description, section.transcript, section.summary].filter(Boolean).join("\n\n");
      if (!source.trim()) return new NextResponse("No content to summarize", { status: 400 });
      const summary = await summarizeText(source);
      await db.section.update({ where: { id: sectionId }, data: { summary } });
      return NextResponse.json({ summary, sectionId });
    }

    const course = await db.course.findUnique({
      where: { id: courseId },
      include: { sections: { where: { isPublished: true }, orderBy: { position: "asc" } } },
    });
    if (!course) return new NextResponse("Not found", { status: 404 });
    if (!(await getCourseWithAccess(userId, courseId))?.hasAccess) return new NextResponse("Forbidden", { status: 403 });
    const source = course.sections.map((s) => `${s.title}\n${s.description || ""}\n${s.transcript || ""}\n${s.summary || ""}`).join("\n\n");
    if (!source.trim()) return new NextResponse("No content to summarize", { status: 400 });
    const summary = await summarizeText(source);
    return NextResponse.json({ summary, courseId });
  } catch (err) {
    console.log("[AI_SUMMARY_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
