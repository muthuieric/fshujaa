"use client";

import MuxUploader from "@mux/mux-uploader-react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import toast from "react-hot-toast";

import LessonVideo from "@/components/sections/LessonVideo";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/errorMessage";

interface VideoUploadProps {
  courseId: string;
  sectionId: string;
  playbackId?: string | null;
}

const VideoUpload = ({ courseId, sectionId, playbackId }: VideoUploadProps) => {
  const router = useRouter();
  const url = `/api/courses/${courseId}/sections/${sectionId}/video`;
  const uploadId = useRef("");
  const [captions, setCaptions] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);

  const start = async () => {
    const res = await axios.post(url, { captions });
    uploadId.current = res.data.uploadId;
    return res.data.url as string;
  };

  const finish = async () => {
    try {
      setIsFinishing(true);
      // Mux needs a moment to register the upload
      for (let attempt = 0; attempt < 15; attempt++) {
        const res = await axios.put(url, { uploadId: uploadId.current });
        if (res.data.ready) {
          toast.success("Video added. It may take a few minutes before it plays.");
          router.refresh();
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      throw new Error("Timed out");
    } catch (err) {
      console.log("Failed to attach video", err);
      toast.error("The video didn't attach. Please try again.");
    } finally {
      setIsFinishing(false);
    }
  };

  const remove = async () => {
    try {
      await axios.delete(url);
      toast.success("Video removed");
      router.refresh();
    } catch (err) {
      console.log("Failed to remove video", err);
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="max-w-[600px] space-y-3">
      {playbackId && (
        <>
          <LessonVideo playbackId={playbackId} title="Lesson video" />
          <Button type="button" variant="outline" size="sm" onClick={remove}>Remove video</Button>
        </>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={captions} onChange={(e) => setCaptions(e.target.checked)} className="h-4 w-4 accent-shujaa" />
        The video is in English, so write captions automatically
      </label>
      <p className="text-sm text-muted-foreground">For a Kiswahili video, untick this and add a transcript below instead.</p>
      <MuxUploader endpoint={start} onSuccess={finish} pausable />
      {isFinishing && <p role="status" className="text-sm">Finishing up...</p>}
    </div>
  );
};

export default VideoUpload;
