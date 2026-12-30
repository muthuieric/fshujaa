"use client";

import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useT } from "@/lib/i18n/client";
import { readFinished, removeFinished } from "@/lib/progressQueue";

/** Refusals that can still work later: signed out, someone else signed in, account not set up, or too many requests. */
const RETRY = [401, 408, 409, 428, 429];

/** Saves lessons finished without a connection, as soon as there is one. */
const SyncProgress = () => {
  const { userId } = useAuth();
  const router = useRouter();
  const t = useT();

  useEffect(() => {
    if (!userId) return;
    let isRunning = false;

    const sync = async () => {
      if (isRunning || !navigator.onLine) return;
      isRunning = true;
      let saved = 0;
      // A shared phone can hold several students' lessons. Each is saved only by its own student.
      for (const item of readFinished().filter((lesson) => lesson.studentId === userId)) {
        try {
          await axios.post(`/api/courses/${item.courseId}/sections/${item.sectionId}/progress`, { isCompleted: true, completedAt: item.completedAt, studentId: item.studentId });
          removeFinished(item, true);
          saved += 1;
        } catch (err) {
          const status = axios.isAxiosError(err) ? err.response?.status : undefined;
          // No answer, or a problem on our side: keep everything and try again later
          if (!status || status >= 500 || RETRY.includes(status)) break;
          // The lesson or their access to it is gone
          removeFinished(item, false);
        }
      }
      isRunning = false;
      if (saved > 0) {
        toast.success(t(saved === 1 ? "Your offline lesson is now saved." : "{count} offline lessons are now saved.", { count: saved }));
        router.refresh();
      }
    };

    sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [userId, router, t]);

  return null;
};

export default SyncProgress;
