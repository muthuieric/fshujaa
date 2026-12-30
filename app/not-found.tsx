import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import Page from "@/components/layout/Page";
import SimpleHeader from "@/components/layout/SimpleHeader";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getT();
  return (
    <>
      <SimpleHeader />
      <Page title={t("Page not found")} description={t("This page doesn't exist or has moved.")} narrow>
        <Link href="/" className="inline-block"><Button>{t("Go to the home page")}</Button></Link>
      </Page>
    </>
  );
}
