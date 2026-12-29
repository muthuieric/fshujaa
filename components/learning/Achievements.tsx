import { Award, Flame, Star } from "lucide-react";
import { getAchievements } from "@/lib/achievements";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";

export const BadgeList = async ({ badges }: { badges: { name: string; isEarned: boolean }[] }) => {
  const t = await getT();
  return (
    <ul className="flex flex-wrap gap-2">
      {badges.map((badge) => (
        <li key={badge.name} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${badge.isEarned ? "border-shujaa bg-[#FFF8EB] font-medium" : "border-dashed text-muted-foreground"}`}>
          <Award className={`h-4 w-4 ${badge.isEarned ? "text-shujaa" : ""}`} />
          {t(badge.name)}
          {!badge.isEarned && <span className="sr-only"> ({t("not earned yet")})</span>}
        </li>
      ))}
    </ul>
  );
};

const Achievements = async ({ studentId }: { studentId: string }) => {
  const [t, { streak, points, badges }] = await Promise.all([getT(), asUser(studentId, (tx) => getAchievements(studentId, tx))]);
  return (
    <section className="mt-7 border rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <p className="flex items-center gap-2"><Flame className="h-5 w-5 text-shujaa" /> {t("Days in a row:")} <strong className="text-lg">{streak}</strong></p>
        <p className="flex items-center gap-2"><Star className="h-5 w-5 text-shujaa" /> {t("Points:")} <strong className="text-lg">{points}</strong></p>
      </div>
      <BadgeList badges={badges} />
    </section>
  );
};

export default Achievements;
