import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="max-w-md mx-auto px-6 py-24 text-center space-y-4">
      <p className="text-3xl font-bold">F-<span className="text-shujaa">Shujaa</span></p>
      <h1 className="text-2xl font-bold">{t("Page not found")}</h1>
      <p className="text-muted-foreground">{t("This page doesn't exist or has moved.")}</p>
      <Link href="/" className="inline-block underline">{t("Go to the home page")}</Link>
    </main>
  );
}
