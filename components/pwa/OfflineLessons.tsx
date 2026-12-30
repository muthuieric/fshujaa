"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { readLessons, writeLessons, type SavedLesson } from "@/lib/offline";
import { addFinished, readFinished } from "@/lib/progressQueue";
import Logo from "@/components/brand/Logo";

const OfflineLessons = () => {
  const t = useT();
  const [lessons, setLessons] = useState<SavedLesson[] | null>(null);
  const [finished, setFinished] = useState<string[]>([]);

  useEffect(() => {
    setLessons(readLessons());
    setFinished(readFinished().map((item) => item.sectionId));
  }, []);

  const finish = ({ id, courseId, studentId }: SavedLesson) => {
    if (!courseId || !studentId) return;
    if (!addFinished({ studentId, courseId, sectionId: id })) return toast.error(t("There's no space left to save this lesson."));
    setFinished([...finished, id]);
  };

  const remove = (id: string) => {
    const next = (lessons || []).filter((lesson) => lesson.id !== id);
    writeLessons(next);
    setLessons(next);
  };

  return (
    <main className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      {/* A full page load, so it works again as soon as the connection does */}
      <a href="/learning" aria-label="F-Shujaa"><Logo className="text-2xl" /></a>
      <div>
        <h1 className="text-2xl font-bold">{t("Offline lessons")}</h1>
        <p className="text-muted-foreground mt-1">{t("Lessons saved on this device. They open without internet.")}</p>
      </div>
      {lessons?.length === 0 && <p>{t("Nothing saved yet. Open a lesson and choose Save for offline.")}</p>}
      {lessons?.map((lesson) => (
        <details key={lesson.id} className="border rounded-lg p-4">
          <summary className="cursor-pointer font-semibold">
            {lesson.title} <span className="font-normal text-sm text-muted-foreground">{lesson.course}</span>
          </summary>
          <p className="mt-4 whitespace-pre-wrap leading-relaxed">{lesson.text}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {lesson.isCompleted ? (
              <p className="font-bold text-green-800">{t("Completed")}</p>
            ) : finished.includes(lesson.id) ? (
              <p role="status" className="font-bold text-green-800">{t("Completed. We'll save it when you're back online.")}</p>
            ) : (
              lesson.courseId && lesson.studentId && <Button size="sm" onClick={() => finish(lesson)}>{t("Mark as complete")}</Button>
            )}
            <Button variant="outline" size="sm" onClick={() => remove(lesson.id)}>{t("Remove from this device")}</Button>
          </div>
        </details>
      ))}
    </main>
  );
};

export default OfflineLessons;
