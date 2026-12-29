import { Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/calendar";
import { getLanguage, getT } from "@/lib/i18n/server";

interface LiveClassCardProps {
  live: { id: string; title: string; startsAt: Date; durationMinutes: number; joinUrl: string };
  courseTitle?: string;
}

const LiveClassCard = async ({ live, courseTitle }: LiveClassCardProps) => {
  const [t, language] = await Promise.all([getT(), getLanguage()]);
  return (
    <article className="flex flex-wrap items-center gap-4 border rounded-lg p-4">
      <Video className="h-5 w-5 shrink-0 text-shujaa" />
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-semibold">{live.title}</p>
        <p className="text-sm text-muted-foreground">
          {[courseTitle, formatDateTime(live.startsAt, language), t("{count} minutes", { count: live.durationMinutes })].filter(Boolean).join(" · ")}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <a href={`/api/live-classes/${live.id}/calendar`} download className="text-sm underline">{t("Add to calendar")}</a>
        <a href={live.joinUrl} target="_blank" rel="noopener noreferrer"><Button size="sm">{t("Join class")}</Button></a>
      </div>
    </article>
  );
};

export default LiveClassCard;
