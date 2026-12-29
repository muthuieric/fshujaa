import UnsubscribeButton from "@/components/settings/UnsubscribeButton";
import { getT } from "@/lib/i18n/server";

const UnsubscribePage = async (props: { searchParams: Promise<{ token?: string; kind?: string }> }) => {
  const { token, kind } = await props.searchParams;
  const t = await getT();
  return (
    <div className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
      <h1 className="text-2xl font-bold">{t("Stop reminders")}</h1>
      <p className="text-muted-foreground">{t(kind === "events" ? "You won't get any more emails about grades, live classes and announcements. You'll still see them on the site." : "You won't get any more emails or SMS about unfinished courses.")}</p>
      <UnsubscribeButton token={typeof token === "string" ? token : ""} isEvents={kind === "events"} />
    </div>
  );
};

export default UnsubscribePage;
