"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";

/** Shown in place of a page that failed. The menu around it keeps working. */
const ErrorView = ({ error }: { error: Error & { digest?: string } }) => {
  const t = useT();
  useEffect(() => console.error(error), [error]);

  return (
    <main className="max-w-md mx-auto px-6 py-24 text-center space-y-4">
      <h1 className="text-2xl font-bold">{t("Something went wrong")}</h1>
      <p className="text-muted-foreground">{t("This page didn't load. Try again, or come back in a few minutes.")}</p>
      <div className="flex justify-center items-center gap-4">
        <Button onClick={() => window.location.reload()}>{t("Try again")}</Button>
        <Link href="/" className="underline text-sm">{t("Go to the home page")}</Link>
      </div>
      {error.digest && <p className="text-xs text-muted-foreground">{t("Reference: {code}", { code: error.digest })}</p>}
    </main>
  );
};

export default ErrorView;
