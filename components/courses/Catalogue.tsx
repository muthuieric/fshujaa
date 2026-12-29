import { auth } from "@clerk/nextjs/server";
import CourseCard from "@/components/courses/CourseCard";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import Categories from "@/components/custom/Categories";
import { getCatalogue } from "@/lib/catalogue";
import { db } from "@/lib/db";
import type { Search } from "@/lib/listing";
import { getT } from "@/lib/i18n/server";

const Catalogue = async ({ categoryId, search }: { categoryId: string | null; search: Search }) => {
  const [{ userId }, t] = await Promise.all([auth(), getT()]);
  const [categories, levels, { courses, page, pages }] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.level.findMany({ orderBy: { name: "asc" } }),
    getCatalogue(userId, categoryId, search),
  ]);

  const filters: ListFilter[] = [
    { name: "level", label: "Level", options: [["", "Any level"], ...levels.map((level) => [level.id, level.name] as const)] },
    { name: "price", label: "Price", options: [["", "Any price"], ["free", "Free"], ["paid", "Paid"]] },
    { name: "language", label: "Language", options: [["", "Any language"], ["sw", "Has Kiswahili lessons"]] },
    { name: "sort", label: "Sort by", options: [["", "Newest"], ["popular", "Most popular"], ["rating", "Highest rated"]] },
  ];
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-8">
      <h1 className="text-3xl font-extrabold md:text-4xl">{search.query ? t("Courses for \"{query}\"", { query: search.query }) : t("Courses")}</h1>
      <Categories categories={categories} selectedCategory={categoryId} />
      <div className="mb-8"><ListControls search={search} filters={filters} searchLabel="Search for courses" searchName="query" /></div>
      {courses.length === 0 && <p className="rounded-md bg-wall p-6">{t("No courses found.")} {t("Try fewer filters, or a different word.")}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {courses.map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
      <div className="mt-8"><Pagination page={page} pages={pages} search={search} /></div>
    </div>
  );
};

export default Catalogue;
