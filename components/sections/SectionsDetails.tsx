"use client";

import { MuxData, Progress, Resource, Section } from "@prisma/client";
import { File, Sparkles } from "lucide-react";
import MuxPlayer from "@mux/mux-player-react";
import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import ProgressButton from "./ProgressButton";
import SectionMenu from "../layout/SectionMenu";
import ReadText from "@/components/custom/ReadText";
import { extractYouTubeId } from "@/lib/utils";
import CourseDiscussions from "@/components/discussions/CourseDiscussions";

interface SectionsDetailsProps {
  course: { id: string; title: string; sections: { id: string; title: string }[] };
  section: Section;
  // False on a free preview lesson of a course the student hasn't bought
  hasAccess: boolean;
  muxData: MuxData | null;
  resources: Resource[] | [];
  progress: Progress | null;
}

const SectionsDetails = ({
  course,
  section,
  hasAccess,
  muxData,
  resources,
  progress,
}: SectionsDetailsProps) => {
  const [summary, setSummary] = useState<string>((section as any).summary || "");
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    try {
      setLoading(true);
      const res = await axios.post("/api/ai/summary", { sectionId: section.id });
      setSummary(res.data?.summary || summary);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-6 py-4 flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
        <h1 className="text-2xl font-bold">{section.title}</h1>

        <div className="flex gap-3 flex-wrap">
          <SectionMenu course={course} />
          {hasAccess && (
            <ProgressButton
              courseId={course.id}
              sectionId={section.id}
              isCompleted={!!progress?.isCompleted}
            />
          )}
        </div>
      </div>

      <ReadText value={section.description!} />

      {muxData?.playbackId && (
        <MuxPlayer playbackId={muxData.playbackId} className="md:max-w-[800px]" />
      )}

      {section.youtubeUrl && (
        <div className="aspect-video max-w-[800px]">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${extractYouTubeId(section.youtubeUrl) || ""}`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="rounded-lg"
          />
        </div>
      )}

      <div className="border rounded-lg p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4" /> AI Lesson Summary</h2>
          {hasAccess && (
            <button onClick={generateSummary} disabled={loading} className="text-sm px-3 py-1.5 border rounded disabled:opacity-50">
              {loading ? "Generating..." : "Generate summary"}
            </button>
          )}
        </div>
        {summary ? (
          <p className="text-sm whitespace-pre-wrap">{summary}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Generate a summary from lesson content/transcript (if available).</p>
        )}
      </div>

      {resources.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-3">Resources</h2>
          <div className="space-y-2">
            {resources.map((resource) => (
              <Link
                key={resource.id}
                href={resource.fileUrl}
                target="_blank"
                className="flex items-center bg-[#FFF8EB] rounded-lg text-sm font-medium p-3"
              >
                <File className="h-4 w-4 mr-4" />
                {resource.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {hasAccess && <CourseDiscussions courseId={course.id} sectionId={section.id} />}
    </div>
  );
};

export default SectionsDetails;