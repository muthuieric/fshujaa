import { auth } from "@clerk/nextjs/server";
import { Lock } from "lucide-react";
import { redirect } from "next/navigation";

import EnrollButton from "@/components/courses/EnrollButton";
import SectionMenu from "@/components/layout/SectionMenu";
import SectionsDetails from "@/components/sections/SectionsDetails";
import { aiEnabled } from "@/lib/ai";
import { getCourseAccess } from "@/lib/access";
import { getLanguage, getT } from "@/lib/i18n/server";
import { cleanHtml } from "@/lib/richText";
import { asUser } from "@/lib/asUser";
import { db } from "@/lib/db";

const SectionDetailsPage = async (props: {
  params: Promise<{ courseId: string; sectionId: string }>;
}) => {
  const params = await props.params;
  const { courseId, sectionId } = params;
  const { userId } = await auth();

  if (!userId) {
    return redirect(`/sign-in?redirect_url=${encodeURIComponent(`/courses/${courseId}/sections/${sectionId}`)}`);
  }

  // Only menu fields for the other lessons: this object is sent to the browser
  const course = await db.course.findUnique({
    where: { id: courseId, isPublished: true },
    select: {
      id: true,
      title: true,
      price: true,
      instructorId: true,
      sections: {
        where: { isPublished: true },
        orderBy: { position: "asc" },
        select: { id: true, title: true },
      },
      quizzes: { where: { isPublished: true }, orderBy: { createdAt: "asc" }, take: 1, select: { id: true, title: true } },
    },
  });

  if (!course) return redirect("/");

  const section = await db.section.findUnique({
    where: { id: sectionId, courseId, isPublished: true },
  });

  if (!section) return redirect(`/courses/${courseId}/overview`);

  const [t, language] = await Promise.all([getT(), getLanguage()]);
  const { hasAccess } = await getCourseAccess(userId, course);

  if (!hasAccess && !section.isFree) {
    return (
      <div className="px-6 py-4 flex flex-col gap-5">
        <div className="flex justify-between items-center gap-3">
          <h1 className="text-2xl font-bold">{(language === "sw" && section.titleSw) || section.title}</h1>
          <SectionMenu course={course} />
        </div>
        <div className="border rounded-lg p-8 flex flex-col items-center gap-4 text-center">
          <Lock className="h-8 w-8 text-rust" />
          <p>{t("Buy this course to unlock all its lessons, files and certificate.")}</p>
          <EnrollButton courseId={course.id} price={course.price} />
        </div>
      </div>
    );
  }

  const [muxData, resources, [progress, note]] = await Promise.all([
    db.muxData.findUnique({ where: { sectionId } }),
    db.resource.findMany({ where: { sectionId } }),
    asUser(userId, (tx) =>
      Promise.all([
        tx.progress.findUnique({ where: { studentId_sectionId: { studentId: userId, sectionId } }, select: { isCompleted: true, videoSeconds: true } }),
        tx.lessonNote.findUnique({ where: { studentId_sectionId: { studentId: userId, sectionId } }, select: { body: true } }),
      ])
    ),
  ]);

  return (
    <SectionsDetails
      course={course}
      section={{
        id: section.id,
        title: (language === "sw" && section.titleSw) || section.title,
        html: cleanHtml((language === "sw" && section.descriptionSw) || section.description),
        youtubeUrl: section.youtubeUrl,
        summary: section.summary,
        practiceCode: section.practiceCode,
        transcript: section.transcript,
      }}
      hasAccess={hasAccess}
      playbackId={muxData?.playbackId}
      resources={resources}
      isCompleted={!!progress?.isCompleted}
      videoSeconds={progress?.videoSeconds || 0}
      aiEnabled={aiEnabled()}
      note={note?.body || ""}
    />
  );
};

export default SectionDetailsPage;
