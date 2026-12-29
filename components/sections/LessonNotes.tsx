"use client";

import { Download, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { htmlToText, readLessons, writeLessons } from "@/lib/offline";

const LessonNotes = ({ id, course, title, html }: { id: string; course: string; title: string; html: string }) => {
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
    const next = isSaved ? others : [...others, { id, course, title, text: htmlToText(html), savedAt: new Date().toISOString() }];
    if (!writeLessons(next)) return toast.error(t("There's no space left to save this lesson."));
    setIsSaved(!isSaved);
    toast.success(t(isSaved ? "Removed from this device" : "Saved. You can read it without internet."));
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button type="button" variant="outline" size="sm" onClick={toggleSaved}>
        <WifiOff className="h-4 w-4 mr-2" /> {t(isSaved ? "Remove offline copy" : "Save for offline")}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={download}>
        <Download className="h-4 w-4 mr-2" /> {t("Download notes")}
      </Button>
    </div>
  );
};

export default LessonNotes;
