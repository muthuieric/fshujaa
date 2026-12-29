import Link from "next/link";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const PathsPage = async () => {
  const t = await getT();
  const paths = await db.learningPath.findMany({
    where: { isPublished: true, courses: { some: { course: { isPublished: true } } } },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { courses: { where: { course: { isPublished: true } } } } } },
  });

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Learning paths")}</h1>
        <p className="mt-1 text-muted-foreground">{t("Courses in the right order, from the first lesson to a new skill.")}</p>
      </div>
      {paths.length === 0 && <p>{t("No learning paths yet.")}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        {paths.map((path) => (
          <Link key={path.id} href={`/paths/${path.id}`} className="border rounded-lg p-5 space-y-2 hover:bg-[#FFF8EB]">
            <h2 className="text-lg font-bold">{path.title}</h2>
            <p className="text-sm line-clamp-3">{path.description}</p>
            <p className="text-sm text-muted-foreground">{t("Courses: {count}", { count: path._count.courses })}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PathsPage;
