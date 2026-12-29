"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  const t = useT();
  useEffect(() => console.error(error), [error]);

  return (
    <main className="max-w-md mx-auto px-6 py-24 text-center space-y-4">
      <p className="text-3xl font-bold">F-<span className="text-shujaa">Shujaa</span></p>
      <h1 className="text-2xl font-bold">{t("Something went wrong")}</h1>
      <p className="text-muted-foreground">{t("This page didn't load. Try again, or come back in a few minutes.")}</p>
      <Button onClick={() => window.location.reload()}>{t("Try again")}</Button>
      {error.digest && <p className="text-xs text-muted-foreground">{error.digest}</p>}
    </main>
  );
}
