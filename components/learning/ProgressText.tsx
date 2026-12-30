import { getT } from "@/lib/i18n/server";
import type { getStepProgress } from "@/lib/steps";

/** "3 of 7 lessons completed, 1 quiz left" */
const ProgressText = async ({ progress }: { progress: ReturnType<typeof getStepProgress> }) => {
  const t = await getT();
  const { percent, lessons, lessonsDone, quizzesLeft } = progress;
  if (percent === 100) return t("Everything done");
  const quizzes = quizzesLeft > 0 ? `, ${t(quizzesLeft === 1 ? "1 quiz left" : "{count} quizzes left", { count: quizzesLeft })}` : "";
  return `${t("{done} of {total} lessons completed", { done: lessonsDone, total: lessons })}${quizzes}`;
};

export default ProgressText;
