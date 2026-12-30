import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import DeleteAccount from "@/components/settings/DeleteAccount";
import { getT } from "@/lib/i18n/server";

const AccountPage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const t = await getT();

  return (
    <div className="max-w-xl mx-auto px-6 py-8 space-y-8">
      <h1 className="text-2xl font-bold">{t("Privacy and data")}</h1>
      <section className="border rounded-lg p-5 space-y-3">
        <h2 className="text-lg font-semibold">{t("Your data")}</h2>
        <p className="text-sm text-muted-foreground">{t("Get a copy of everything we hold about your learning.")}</p>
        <div className="flex flex-wrap gap-4 text-sm">
          <a href="/api/account" download className="font-medium underline">{t("Download my data")}</a>
          <Link href="/settings/payments" className="underline">{t("My payments")}</Link>
          <Link href="/privacy" className="underline">{t("Privacy")}</Link>
        </div>
      </section>
      <section className="border border-red-200 rounded-lg p-5 space-y-3">
        <h2 className="text-lg font-semibold">{t("Delete my account")}</h2>
        <p className="text-sm">
          {t("This deletes your account, progress, work, posts and certificates. Your certificates will no longer pass verification. We keep payment records without your name, as proof of the transaction. This can't be undone.")}
        </p>
        <DeleteAccount />
      </section>
    </div>
  );
};

export default AccountPage;
