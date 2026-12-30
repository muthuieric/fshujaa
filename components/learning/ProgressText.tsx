import { getT } from "@/lib/i18n/server";
import type { getStepProgress } from "@/lib/steps";

/** "7 of 7 lessons completed, 1 quiz left, 1 assignment left" */
const ProgressText = async ({ progress }: { progress: ReturnType<typeof getStepProgress> }) => {
  const t = await getT();
  const { percent, lessons, lessonsDone, quizzesLeft, assignmentsLeft, assignmentsWaiting } = progress;
  if (percent === 100) return t("Everything done");
  return [
    t("{done} of {total} lessons completed", { done: lessonsDone, total: lessons }),
    quizzesLeft > 0 && t(quizzesLeft === 1 ? "1 quiz left" : "{count} quizzes left", { count: quizzesLeft }),
    assignmentsLeft > 0 && t(assignmentsLeft === 1 ? "1 assignment left" : "{count} assignments left", { count: assignmentsLeft }),
    assignmentsWaiting > 0 && t(assignmentsWaiting === 1 ? "1 assignment being marked" : "{count} assignments being marked", { count: assignmentsWaiting }),
  ].filter(Boolean).join(", ");
};

export default ProgressText;
