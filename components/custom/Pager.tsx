"use client";

import { useT } from "@/lib/i18n/client";
import { buttonVariants } from "@/components/ui/button";

/** Page buttons for lists that load in the browser. */
const Pager = ({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) => {
  const t = useT();
  if (pages <= 1) return null;
  return (
    <nav aria-label={t("Pages")} className="flex items-center gap-4 text-sm">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>{t("Previous")}</button>
      <span>{t("Page {page} of {pages}", { page, pages })}</span>
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>{t("Next")}</button>
    </nav>
  );
};

export default Pager;
