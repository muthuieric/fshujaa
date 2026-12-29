import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import CourseCard from "@/components/courses/CourseCard";
import Categories from "@/components/custom/Categories";
import { Button } from "@/components/ui/button";
import { getCatalogue, type CatalogueSearch } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

const Catalogue = async ({ categoryId, search }: { categoryId: string | null; search: CatalogueSearch }) => {
  const [{ userId }, t] = await Promise.all([auth(), getT()]);
  const [categories, levels, { courses, page, pages }] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.level.findMany({ orderBy: { name: "asc" } }),
    getCatalogue(userId, categoryId, search),
  ]);

  const filters: { name: "level" | "price" | "language" | "sort"; label: string; options: [string, string][] }[] = [
    { name: "level", label: "Level", options: [["", "Any level"], ...levels.map((level): [string, string] => [level.id, level.name])] },
    { name: "price", label: "Price", options: [["", "Any price"], ["free", "Free"], ["paid", "Paid"]] },
    { name: "language", label: "Language", options: [["", "Any language"], ["sw", "Has Kiswahili lessons"]] },
    { name: "sort", label: "Sort by", options: [["", "Newest"], ["popular", "Most popular"], ["rating", "Highest rated"]] },
  ];
  const pageLink = (number: number) => {
    const query = new URLSearchParams();
    for (const { name } of filters) if (typeof search[name] === "string" && search[name]) query.set(name, search[name]);
    query.set("page", String(number));
    return `?${query}`;
  };

  return (
    <div className="md:mt-5 px-4 md:px-10 xl:px-16 pb-16">
      <Categories categories={categories} selectedCategory={categoryId} />
      {/* A plain form, so filtering works before any scripts have loaded */}
      <form className="flex flex-wrap items-end justify-center gap-3 mb-8 text-sm">
        {filters.map(({ name, label, options }) => (
          <label key={name} className="space-y-1">
            <span className="block font-medium">{t(label)}</span>
            <select name={name} defaultValue={typeof search[name] === "string" ? search[name] : ""} className="border rounded-md px-3 h-10 bg-white">
              {options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}
            </select>
          </label>
        ))}
        <Button type="submit" variant="outline">{t("Show courses")}</Button>
      </form>
      {courses.length === 0 && <p className="text-center text-muted-foreground">{t("No courses found.")}</p>}
      <div className="flex flex-wrap gap-7 justify-center">
        {courses.map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
      {pages > 1 && (
        <nav className="flex justify-center gap-4 mt-8 text-sm">
          {page > 1 && <Link href={pageLink(page - 1)} className="underline">{t("Previous")}</Link>}
          <span>{t("Page {page} of {pages}", { page, pages })}</span>
          {page < pages && <Link href={pageLink(page + 1)} className="underline">{t("Next")}</Link>}
        </nav>
      )}
    </div>
  );
};

export default Catalogue;
