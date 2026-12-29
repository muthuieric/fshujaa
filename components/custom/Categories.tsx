import type { Category } from "@prisma/client";
import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

const Categories = async ({ categories, selectedCategory }: { categories: Category[]; selectedCategory: string | null }) => {
  const t = await getT();
  const items = [{ id: null, name: "All Categories" }, ...categories];

  return (
    // Scrolls sideways on phones instead of pushing the courses down
    <nav aria-label={t("Categories")} className="-mx-4 my-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
      {items.map(({ id, name }) => {
        const isSelected = id === selectedCategory;
        return (
          <Link
            key={name}
            href={id ? `/categories/${id}` : "/coursescategory"}
            aria-current={isSelected ? "page" : undefined}
            className={cn("flex h-11 shrink-0 items-center rounded-full border border-input px-4 text-sm font-medium hover:border-paint", isSelected && "border-paint bg-paint font-bold text-white")}
          >
            {t(name)}
          </Link>
        );
      })}
    </nav>
  );
};

export default Categories;
