import UnsubscribeButton from "@/components/settings/UnsubscribeButton";
import { getT } from "@/lib/i18n/server";

const UnsubscribePage = async (props: { searchParams: Promise<{ token?: string }> }) => {
  const { token } = await props.searchParams;
  const t = await getT();
  return (
    <div className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
      <h1 className="text-2xl font-bold">{t("Stop reminders")}</h1>
      <p className="text-muted-foreground">{t("You won't get any more emails or SMS about unfinished courses.")}</p>
      <UnsubscribeButton token={typeof token === "string" ? token : ""} />
    </div>
  );
};

export default UnsubscribePage;
