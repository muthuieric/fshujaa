"use client";

import { useAuth } from "@clerk/nextjs";
import { Download, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useT } from "@/lib/i18n/client";
import { htmlToText, readLessons, writeLessons } from "@/lib/offline";

interface LessonNotesProps {
  id: string;
  courseId: string;
  course: string;
  title: string;
  html: string;
  isCompleted: boolean;
  /** False on a free preview, where there's no progress to keep. */
  canComplete: boolean;
}

const LessonNotes = ({ id, courseId, course, title, html, isCompleted, canComplete }: LessonNotesProps) => {
  const { userId } = useAuth();
  const t = useT();
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => setIsSaved(readLessons().some((lesson) => lesson.id === id)), [id]);

  const download = () => {
    const file = new Blob([`${course}\n${title}\n\n${htmlToText(html)}\n`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 60) || "lesson"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleSaved = () => {
    const others = readLessons().filter((lesson) => lesson.id !== id);
    const next = isSaved ? others : [...others, { id, course, title, text: htmlToText(html), savedAt: new Date().toISOString(), isCompleted, ...(canComplete && userId ? { courseId, studentId: userId } : {}) }];
    if (!writeLessons(next)) return toast.error(t("There's no space left to save this lesson."));
    setIsSaved(!isSaved);
    toast.success(t(isSaved ? "Removed from this device" : "Saved. You can read it without internet."));
  };

  return (
    <div className="flex flex-wrap gap-x-5">
      <button type="button" className="flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline" onClick={toggleSaved}>
        <WifiOff className="h-5 w-5 mr-2 text-rust" /> {t(isSaved ? "Remove offline copy" : "Save for offline")}
      </button>
      <button type="button" className="flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline" onClick={download}>
        <Download className="h-5 w-5 mr-2 text-rust" /> {t("Download notes")}
      </button>
    </div>
  );
};

export default LessonNotes;
