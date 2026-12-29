import { auth } from "@clerk/nextjs/server";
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
    <div className="max-w-xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Reminders")}</h1>
        <p className="mt-1 text-muted-foreground">{t("We remind you about unfinished courses, once a week at most.")}</p>
      </div>
      <ReminderForm email={settings?.email ?? true} events={settings?.events ?? true} sms={settings?.sms ?? false} phone={settings?.phone || ""} />
    </div>
  );
};

export default ReminderSettingsPage;
