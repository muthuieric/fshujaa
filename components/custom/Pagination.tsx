import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import type { Search } from "@/lib/listing";

/** Links to the other pages of a list, keeping its search and filters. */
const Pagination = async ({ page, pages, search }: { page: number; pages: number; search: Search }) => {
  if (pages <= 1) return null;
  const t = await getT();
  const href = (number: number) => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(search).filter(([, value]) => value)), page: String(number) })}`;

  return (
    <nav aria-label={t("Pages")} className="flex items-center gap-4 text-sm">
      {page > 1 && <Link href={href(page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>{t("Previous")}</Link>}
      <span>{t("Page {page} of {pages}", { page, pages })}</span>
      {page < pages && <Link href={href(page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>{t("Next")}</Link>}
    </nav>
  );
};

export default Pagination;
