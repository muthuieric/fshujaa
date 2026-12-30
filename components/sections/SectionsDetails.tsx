"use client";

import { Resource } from "@prisma/client";
import { File, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import LessonSteps from "@/components/sections/LessonSteps";
import SectionMenu from "../layout/SectionMenu";
import ReadText from "@/components/custom/ReadText";
import CourseDiscussions from "@/components/discussions/CourseDiscussions";
import CodePractice from "@/components/learning/CodePractice";
import PrivateNote from "@/components/learning/PrivateNote";
import LessonNotes from "@/components/sections/LessonNotes";
import LessonOpened from "@/components/sections/LessonOpened";
import { savePosition } from "@/lib/savePosition";
import LessonVideo from "@/components/sections/LessonVideo";
import { useT } from "@/lib/i18n/client";
import { errorMessage } from "@/lib/errorMessage";

interface SectionsDetailsProps {
  course: { id: string; title: string; sections: { id: string; title: string }[]; quizzes: { id: string; title: string }[] };
  section: { id: string; title: string; html: string; youtubeUrl: string | null; summary: string | null; practiceCode: string | null; transcript: string | null };
  // False on a free preview lesson of a course the student hasn't bought
  hasAccess: boolean;
  playbackId?: string | null;
  resources: Resource[];
  isCompleted: boolean;
  videoSeconds: number;
  aiEnabled: boolean;
  note: string;
}

const SectionsDetails = ({ course, section, hasAccess, playbackId, resources, isCompleted, videoSeconds, aiEnabled, note }: SectionsDetailsProps) => {
  const t = useT();
  const [summary, setSummary] = useState(section.summary || "");
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    try {
      setLoading(true);
      const res = await axios.post("/api/ai/summary", { sectionId: section.id });
      setSummary(res.data?.summary || summary);
    } catch (err) {
      toast.error(t(errorMessage(err)));
    } finally {
      setLoading(false);
    }
  };

  const index = course.sections.findIndex((item) => item.id === section.id);
  const toStep = (item?: { id: string; title: string }) => (item ? { title: item.title, href: `/courses/${course.id}/sections/${item.id}` } : null);
  const quiz = course.quizzes[0];

  return (
    <div className="mx-auto flex max-w-[1000px] flex-col gap-7 px-4 py-6 md:px-8 md:py-8">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            {t("Lesson {number} of {total}", { number: index + 1, total: course.sections.length })}
            {isCompleted && <span className="ml-3 font-bold text-green-800">{t("Completed")}</span>}
          </p>
          <SectionMenu course={course} />
        </div>
        <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">{section.title}</h1>
        <LessonNotes id={section.id} courseId={course.id} course={course.title} title={section.title} html={section.html} isCompleted={isCompleted} canComplete={hasAccess} />
      </header>

      {hasAccess && <LessonOpened courseId={course.id} sectionId={section.id} />}
      <LessonVideo
        key={`video-${section.id}`}
        playbackId={playbackId}
        youtubeUrl={section.youtubeUrl}
        title={section.title}
        startAt={videoSeconds}
        onPosition={hasAccess ? (seconds) => savePosition(course.id, section.id, seconds) : undefined}
      />

      {section.transcript && (
        <details className="border rounded-lg p-4 max-w-[800px]">
          <summary className="cursor-pointer font-semibold">{t("Read the video instead")}</summary>
          <p className="mt-3 whitespace-pre-wrap">{section.transcript}</p>
        </details>
      )}

      <ReadText html={section.html} />

      {resources.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-3">{t("Resources")}</h2>
          <div className="space-y-2">
            {resources.map((resource) => (
              <Link
                key={resource.id}
                href={resource.fileUrl}
                target="_blank"
                className="flex items-center bg-wall rounded-md min-h-11 font-medium p-3"
              >
                <File className="h-4 w-4 mr-4" />
                {resource.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {section.practiceCode && <CodePractice key={`practice-${section.id}`} sectionId={section.id} starter={section.practiceCode} />}

      <LessonSteps
        key={`steps-${section.id}`}
        courseId={course.id}
        sectionId={section.id}
        isCompleted={isCompleted}
        canComplete={hasAccess}
        previous={toStep(course.sections[index - 1])}
        next={toStep(course.sections[index + 1]) || (quiz && hasAccess ? { title: quiz.title, href: `/courses/${course.id}/quizzes/${quiz.id}` } : { title: t("Back to course"), href: `/courses/${course.id}/overview` })}
      />

      {hasAccess && <PrivateNote key={`note-${section.id}`} sectionId={section.id} initial={note} />}

      {(summary || (aiEnabled && hasAccess)) && (
      <div className="border rounded-lg p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4" /> {t("AI Lesson Summary")}</h2>
          {hasAccess && !summary && (
            <button onClick={generateSummary} disabled={loading} className="text-sm px-3 py-1.5 border rounded disabled:opacity-50">
              {t(loading ? "Generating..." : "Generate summary")}
            </button>
          )}
        </div>
        {summary ? (
          <p className="text-sm whitespace-pre-wrap">{summary}</p>
        ) : (
          <p className="text-sm text-muted-foreground">{t("No summary yet.")}</p>
        )}
      </div>
      )}

      {hasAccess && <CourseDiscussions courseId={course.id} sectionId={section.id} />}
    </div>
  );
};

export default SectionsDetails;