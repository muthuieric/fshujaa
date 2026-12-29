import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

interface ContinueCardProps {
  course: { title: string; imageUrl: string | null; sections: { progress: { isCompleted: boolean }[] }[] };
  nextStep: { title: string; href: string };
}

/** The one thing most students come back for. */
const ContinueCard = async ({ course, nextStep }: ContinueCardProps) => {
  const t = await getT();
  const total = course.sections.length;
  const done = course.sections.filter((section) => section.progress.some((item) => item.isCompleted)).length;

  return (
    <section className="grid overflow-hidden rounded-md bg-paint text-white md:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4 p-6 md:p-10">
        <h2 className="text-2xl font-extrabold leading-tight md:text-3xl">{course.title}</h2>
        <div className="max-w-md space-y-2">
          <div className="flex gap-1" aria-hidden="true">
            {course.sections.map((_, index) => <span key={index} className={`h-2.5 flex-1 rounded-sm ${index < done ? "bg-sun" : "bg-white/25"}`} />)}
          </div>
          <p>{t("{done} of {total} lessons completed", { done, total })}</p>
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
