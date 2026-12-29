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
    <div className="md:mt-5 px-4 md:px-10 xl:px-16 pb-16">
      {search.query && <h1 className="text-lg md:text-2xl font-semibold mt-6">{t("Courses for \"{query}\"", { query: search.query })}</h1>}
      <Categories categories={categories} selectedCategory={categoryId} />
      <div className="mb-8"><ListControls search={search} filters={filters} searchLabel="Search for courses" searchName="query" /></div>
      {courses.length === 0 && <p className="text-center text-muted-foreground">{t("No courses found.")}</p>}
      <div className="flex flex-wrap gap-7 justify-center">
        {courses.map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
      <div className="mt-8"><Pagination page={page} pages={pages} search={search} /></div>
    </div>
  );
};

export default Catalogue;
