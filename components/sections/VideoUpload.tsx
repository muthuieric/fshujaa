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
  const [isFinishing, setIsFinishing] = useState(false);

  const start = async () => {
    const res = await axios.post(url);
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
      <MuxUploader endpoint={start} onSuccess={finish} pausable />
      {isFinishing && <p role="status" className="text-sm">Finishing up...</p>}
    </div>
  );
};

export default VideoUpload;
