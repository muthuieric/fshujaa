import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import { getStepProgress } from "@/lib/steps";
import ProgressText from "@/components/learning/ProgressText";

/** One block per step, until there are too many to see. */
const MAX_BLOCKS = 20;

interface ContinueCardProps {
  course: { title: string; imageUrl: string | null; sections: { progress: { isCompleted: boolean }[] }[]; quizzes: { attempts: { id: string }[] }[]; assignments: { submissions: { status: string }[] }[] };
  nextStep: { title: string; href: string };
}

/** The one thing most students come back for. */
const ContinueCard = async ({ course, nextStep }: ContinueCardProps) => {
  const t = await getT();
  const progress = getStepProgress(course);

  return (
    <section className="grid overflow-hidden rounded-md bg-paint text-white md:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4 p-6 md:p-10">
        <h2 className="text-2xl font-extrabold leading-tight md:text-3xl">{course.title}</h2>
        <div className="max-w-md space-y-2">
          {progress.steps.length <= MAX_BLOCKS ? (
            <div className="flex gap-1" aria-hidden="true">
              {progress.steps.map((isDone, index) => <span key={index} className={`h-2.5 flex-1 rounded-sm ${isDone ? "bg-sun" : "bg-white/25"}`} />)}
            </div>
          ) : (
            <div className="h-2.5 overflow-hidden rounded-sm bg-white/25" aria-hidden="true">
              <div className="h-full bg-sun" style={{ width: `${progress.percent}%` }} />
            </div>
          )}
          <p><ProgressText progress={progress} /></p>
        </div>
        <Link href={nextStep.href} className="inline-block max-w-full">
          <Button size="lg" className="h-auto min-h-14 whitespace-normal py-3 text-left">{t("Continue: {title}", { title: nextStep.title })}</Button>
        </Link>
      </div>
      <Image src={course.imageUrl || "/image_placeholder.webp"} alt="" width={520} height={320} sizes="520px" className="h-full w-full object-cover max-md:hidden" />
    </section>
  );
};

export default ContinueCard;
