"use client";

import {
  Course,
  MuxData,
  Progress,
  Purchase,
  Resource,
  Section,
} from "@prisma/client";
import { File } from "lucide-react";
import MuxPlayer from "@mux/mux-player-react";
import Link from "next/link";
import ProgressButton from "./ProgressButton";
import SectionMenu from "../layout/SectionMenu";
import ReadText from "@/components/custom/ReadText";
import { extractYouTubeId } from "@/lib/utils"; // Import the utility function


interface SectionsDetailsProps {
  course: Course & { sections: Section[] };
  section: Section;
  purchase: Purchase | null;
  muxData: MuxData | null;
  resources: Resource[] | [];
  progress: Progress | null;
}

const SectionsDetails = ({
  course,
  section,
  purchase,
  muxData,
  resources,
  progress,
}: SectionsDetailsProps) => {
  // Remove all purchase-related logic since everything is free now
  return (
    <div className="px-6 py-4 flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center">
        <h1 className="text-2xl font-bold max-md:mb-4">{section.title}</h1>

        <div className="flex gap-4">
          <SectionMenu course={course} />
          {/* Only show progress button since purchase is no longer required */}
          <ProgressButton
            courseId={course.id}
            sectionId={section.id}
            isCompleted={!!progress?.isCompleted}
          />
        </div>
      </div>

      <ReadText value={section.description!} />

   
       {/* Only show video player if muxData with playbackId exists */}
       {muxData?.playbackId && (
        <MuxPlayer
          playbackId={muxData.playbackId}
          className="md:max-w-[600px]"
        />
      )}


      {/* Show YouTube player if youtubeUrl exists */}
      {section.youtubeUrl && (
        <div className="aspect-video max-w-[800px]">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${extractYouTubeId(section.youtubeUrl) || ''}`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="rounded-lg"
          />
        </div>
      )}


    {/* Only show resources section if there are resources */}
    {resources.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-5">Resources</h2>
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
      )}
    </div>
  );
};

export default SectionsDetails;