import UnsubscribeButton from "@/components/settings/UnsubscribeButton";
import Page from "@/components/layout/Page";
import { getT } from "@/lib/i18n/server";

const UnsubscribePage = async (props: { searchParams: Promise<{ token?: string; kind?: string }> }) => {
  const { token, kind } = await props.searchParams;
  const t = await getT();
  return (
    <Page title={t("Stop reminders")} narrow>
      <p className="text-muted-foreground">{t(kind === "events" ? "You won't get any more emails about grades, live classes and announcements. You'll still see them on the site." : "You won't get any more emails or SMS about unfinished courses.")}</p>
      <UnsubscribeButton token={typeof token === "string" ? token : ""} isEvents={kind === "events"} />
    </Page>
  );
};

export default UnsubscribePage;
