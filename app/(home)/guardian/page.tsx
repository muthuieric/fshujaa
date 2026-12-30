import type { Metadata } from "next";
import Link from "next/link";
import GuardianAnswer from "@/components/settings/GuardianAnswer";
import { hashToken } from "@/lib/accountSetup";
import { db } from "@/lib/db";
import { translate } from "@/lib/i18n";
import { getLanguage } from "@/lib/i18n/server";
import { getUserNames } from "@/lib/users";

// The address holds a private token, so it isn't passed on to other sites or search engines
export const metadata: Metadata = { title: "Permission | F-Shujaa", robots: { index: false }, referrer: "no-referrer" };

const GuardianPage = async (props: { searchParams: Promise<{ token?: string; lang?: string }> }) => {
  const [{ token, lang }, chosen] = await Promise.all([props.searchParams, getLanguage()]);
  const t = (text: string, values?: Record<string, string | number>) => translate(lang === "sw" ? "sw" : chosen, text, values);
  const setup = typeof token === "string" ? await db.accountSetup.findUnique({ where: { guardianTokenHash: hashToken(token) } }) : null;

  if (!setup) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 space-y-3">
        <h1 className="text-2xl font-bold">{t("This link is no longer valid")}</h1>
        <p>{t("Ask the student to send a new one.")}</p>
      </div>
    );
  }
  const name = (await getUserNames([setup.userId])).get(setup.userId) || t("A student");

  return (
    <div className="max-w-xl mx-auto px-6 py-10 space-y-5">
      <h1 className="text-2xl font-bold">{t("{name} needs your permission to learn on F-Shujaa", { name })}</h1>
      <p>{t("F-Shujaa teaches tech skills online. {name} told us they're under 18 and that you're their parent or guardian.", { name })}</p>
      <div>
        <h2 className="font-semibold">{t("If you agree")}</h2>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li>{t("We keep their name, contact details, course progress and the work they hand in.")}</li>
          <li>{t("Their teachers see their name and work. Other students in a course see their name on discussion posts.")}</li>
          <li>{t("Some companies that help us run the site keep data outside Kenya.")}</li>
          <li>{t("Free courses cost nothing. Paid courses show their price first.")}</li>
          <li>{t("You can change your answer with this same link, or ask us to delete their account.")}</li>
        </ul>
      </div>
      <p className="text-sm">
        <Link href="/privacy" className="underline">{t("Privacy")}</Link> · <Link href="/terms" className="underline">{t("Terms of use")}</Link> ·{" "}
        <Link href="/contact" className="underline">{t("Contact us")}</Link>
      </p>
      <GuardianAnswer
        token={token as string}
        initial={setup.agreedAt ? "agreed" : setup.declinedAt ? "declined" : null}
        labels={{
          agree: t("I'm their parent or guardian, and I agree"),
          decline: t("I don't agree"),
          agreed: t("Thank you. You agreed, and they can use F-Shujaa."),
          declined: t("You didn't agree, so they can't use F-Shujaa."),
          failed: t("Something went wrong!"),
        }}
      />
    </div>
  );
};

export default GuardianPage;
