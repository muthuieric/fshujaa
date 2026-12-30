import { auth } from "@clerk/nextjs/server";
import Page from "@/components/layout/Page";
import { redirect } from "next/navigation";
import ReminderForm from "@/components/settings/ReminderForm";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";

const ReminderSettingsPage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const t = await getT();
  const settings = await asUser(userId, (tx) => tx.reminderSettings.findUnique({ where: { userId } }));

  return (
    <Page title={t("Reminders")} description={t("We remind you about unfinished courses, once a week at most.")} narrow>
      <ReminderForm email={settings?.email ?? true} events={settings?.events ?? true} sms={settings?.sms ?? false} phone={settings?.phone || ""} />
    </Page>
  );
};

export default ReminderSettingsPage;
