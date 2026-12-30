"use client";

import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { CheckCircle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { addFinished } from "@/lib/progressQueue";
import { useAction } from "@/lib/useAction";

interface LessonStepsProps {
  courseId: string;
  sectionId: string;
  isCompleted: boolean;
  /** False on a free preview, where there's no progress to keep. */
  canComplete: boolean;
  previous: { title: string; href: string } | null;
  next: { title: string; href: string } | null;
}

/** The end of a lesson: finish it and move on with one press. */
const LessonSteps = ({ courseId, sectionId, isCompleted, canComplete, previous, next }: LessonStepsProps) => {
  const t = useT();
  const router = useRouter();
  const { userId } = useAuth();
  const { isBusy, run } = useAction();
  const [isWaiting, setIsWaiting] = useState(false);

  const save = (value: boolean) =>
    run(async () => {
      try {
        const { data } = await axios.post(`/api/courses/${courseId}/sections/${sectionId}/progress`, { isCompleted: value });
        if (data.certificateNo) {
          toast.success(t("You finished the course! Here's your certificate."));
          router.push(`/certificates/verify/${data.certificateNo}`);
        } else if (value && next) router.push(next.href);
      } catch (err) {
        // No answer at all means no connection, so keep it on the device until there is one
        const isOffline = axios.isAxiosError(err) && !err.response;
        if (!value || !userId || !isOffline || !addFinished({ studentId: userId, courseId, sectionId })) throw err;
        setIsWaiting(true);
        return;
      }
      router.refresh();
    });

  return (
    <section className="space-y-5 rounded-md bg-wall p-5 md:p-6">
      {canComplete && !isCompleted && isWaiting && (
        <p role="status" className="font-bold text-green-800">{t("Completed. We'll save it when you're back online.")}</p>
      )}
      {canComplete && !isCompleted && !isWaiting && (
        <Button size="lg" disabled={isBusy} onClick={() => save(true)} className="h-auto min-h-14 w-full whitespace-normal py-3 sm:w-auto">
          {isBusy ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle aria-hidden="true" className="mr-2 h-5 w-5 shrink-0" />}
          {t(next ? "Mark as complete and go on" : "Mark as complete")}
        </Button>
      )}
      {canComplete && isCompleted && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-bold text-green-800">
          <span className="flex items-center gap-2"><CheckCircle aria-hidden="true" className="h-5 w-5" /> {t("Completed")}</span>
          <button type="button" disabled={isBusy} onClick={() => save(false)} className="py-1 text-sm font-medium text-foreground underline underline-offset-4">{t("Mark as not done")}</button>
        </p>
      )}
      <nav aria-label={t("Lessons")} className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        {previous ? (
          <Link href={previous.href} className="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
            <ChevronLeft aria-hidden="true" className="h-5 w-5 shrink-0" /> <span><span className="sr-only">{t("Previous")}: </span>{previous.title}</span>
          </Link>
        ) : <span />}
        {next && (
          <Link href={next.href} className="flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline sm:text-right">
            <span><span className="sr-only">{t("Next")}: </span>{next.title}</span> <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0" />
          </Link>
        )}
      </nav>
    </section>
  );
};

export default LessonSteps;
