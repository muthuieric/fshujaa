import { Award, Flame, Star } from "lucide-react";
import { getAchievements } from "@/lib/achievements";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";

export const BadgeList = async ({ badges }: { badges: { name: string; isEarned: boolean }[] }) => {
  const t = await getT();
  return (
    <ul className="flex flex-wrap gap-2">
      {badges.map((badge) => (
        <li key={badge.name} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${badge.isEarned ? "bg-sun font-bold" : "border border-dashed border-input text-muted-foreground"}`}>
          <Award aria-hidden="true" className="h-4 w-4" />
          {t(badge.name)}
          {!badge.isEarned && <span className="sr-only"> ({t("not earned yet")})</span>}
        </li>
      ))}
    </ul>
  );
};

const Achievements = async ({ studentId }: { studentId: string }) => {
  const [t, { streak, points, badges }] = await Promise.all([getT(), asUser(studentId, (tx) => getAchievements(studentId, tx))]);
  const earned = badges.filter((badge) => badge.isEarned);
  const next = badges.find((badge) => !badge.isEarned);

  return (
    <section className="flex flex-wrap items-center gap-x-8 gap-y-4 border-y py-5">
      <p className="flex items-center gap-2"><Flame aria-hidden="true" className="h-6 w-6 text-rust" /> {t("Days in a row:")} <strong className="text-2xl leading-none">{streak}</strong></p>
      <p className="flex items-center gap-2"><Star aria-hidden="true" className="h-6 w-6 text-rust" /> {t("Points:")} <strong className="text-2xl leading-none">{points}</strong></p>
      <BadgeList badges={earned} />
      {next && <p className="text-sm text-muted-foreground">{t("Next badge: {name}", { name: t(next.name) })}</p>}
      <details className="basis-full text-sm">
        <summary className="inline-block cursor-pointer py-1 font-medium underline underline-offset-4">{t("See all badges")}</summary>
        <div className="pt-3"><BadgeList badges={badges} /></div>
      </details>
    </section>
  );
};

export default Achievements;
