import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import SetupForm from "@/components/settings/SetupForm";
import { asUser } from "@/lib/asUser";
import { getT } from "@/lib/i18n/server";

const WelcomePage = async () => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const setup = await asUser(userId, (tx) =>
    tx.accountSetup.findUnique({ where: { userId }, select: { agreedAt: true, declinedAt: true, guardianName: true, guardianContact: true } })
  );
  if (setup?.agreedAt) return redirect("/coursescategory");
  const t = await getT();

  return (
    <div className="max-w-xl mx-auto px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Welcome to F-Shujaa")}</h1>
        <p className="mt-2 text-muted-foreground">
          {t("Before you start, tell us your age group. The law asks us to get a parent or guardian's permission for anyone under 18.")}
        </p>
      </div>
      <SetupForm
        pending={setup ? { guardianName: setup.guardianName || "", guardianContact: setup.guardianContact || "", isDeclined: !!setup.declinedAt } : null}
      />
      <p className="text-sm">
        <Link href="/privacy" className="underline">{t("Privacy")}</Link> · <Link href="/terms" className="underline">{t("Terms of use")}</Link> ·{" "}
        <Link href="/contact" className="underline">{t("Contact us")}</Link>
      </p>
    </div>
  );
};

export default WelcomePage;
