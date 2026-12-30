import { auth } from "@clerk/nextjs/server";
import { Award, Languages, Signal, WifiOff } from "lucide-react";
import Link from "next/link";
import CourseCard from "@/components/courses/CourseCard";
import HeroSection from "@/components/home/HeroSection";
import { Button } from "@/components/ui/button";
import { cardInclude } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const reasons = [
  { Icon: Signal, title: "Goes easy on your bundles", text: "Videos load only when you press play, and data saver keeps them small." },
  { Icon: WifiOff, title: "Works when the internet doesn't", text: "Save a lesson once and read it again anywhere, with no connection." },
  { Icon: Languages, title: "English and Kiswahili", text: "Switch language at any time from the top of the page." },
  { Icon: Award, title: "A certificate employers can check", text: "Finish a course and share a link that proves it's yours." },
];

export default async function Home() {
  const [t, { userId }] = await Promise.all([getT(), auth()]);
  const [courses, path] = await Promise.all([
    db.course.findMany({ where: { isPublished: true }, orderBy: [{ enrollments: { _count: "desc" } }, { createdAt: "desc" }], take: 4, include: cardInclude(userId) }),
    db.learningPath.findFirst({
      where: { isPublished: true, courses: { some: { course: { isPublished: true } } } },
      orderBy: { createdAt: "asc" },
      include: { courses: { where: { course: { isPublished: true } }, orderBy: { position: "asc" }, take: 5, select: { course: { select: { id: true, title: true } } } } },
    }),
  ]);

  return (
    <main>
      <HeroSection />

      {courses.length > 0 && (
        <section className="mx-auto max-w-[1200px] space-y-6 px-4 py-10 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl font-extrabold">{t("Pick your first course")}</h2>
            <Link href="/coursescategory" className="font-bold text-rust underline underline-offset-4">{t("All courses")}</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
        </section>
      )}

      {path && (
        <section className="bg-paint text-white">
          <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-14 md:px-8 lg:grid-cols-[1fr_1.3fr]">
            <div className="space-y-4">
              <h2 className="text-3xl font-extrabold">{path.title}</h2>
              <p className="max-w-[46ch] text-lg text-white/85">{path.description}</p>
              <Link href={`/paths/${path.id}`} className="inline-block"><Button size="lg">{t("Follow this path")}</Button></Link>
            </div>
            <ol className="space-y-0">
              {path.courses.map(({ course }, index) => (
                <li key={course.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {index < path.courses.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-5 top-10 w-0.5 bg-sun" />}
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sun text-lg font-extrabold text-foreground">{index + 1}</span>
                  <Link href={`/courses/${course.id}/overview`} className="self-center text-lg font-bold underline-offset-4 hover:underline">{course.title}</Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1200px] px-4 py-14 md:px-8">
        <h2 className="max-w-[22ch] text-3xl font-extrabold">{t("Made for slow internet and small screens")}</h2>
        <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {reasons.map(({ Icon, title, text }) => (
            <div key={title} className="flex gap-4 border-t pt-5">
              <Icon aria-hidden="true" className="mt-0.5 h-7 w-7 shrink-0 text-rust" />
              <div>
                <dt className="text-lg font-bold">{t(title)}</dt>
                <dd className="mt-1 text-muted-foreground">{t(text)}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-wall">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-4 py-12 md:px-8">
          <div className="max-w-[56ch] space-y-2">
            <h2 className="text-2xl font-extrabold">{t("Run a school, youth centre or club?")}</h2>
            <p>{t("Give your students one code to join your group, then see who's moving ahead and who needs help.")}</p>
          </div>
          <Link href="/contact"><Button size="lg" variant="outline">{t("Talk to us")}</Button></Link>
        </div>
      </section>
    </main>
  );
}
