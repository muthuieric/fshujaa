import SectionsDetails from "@/components/sections/SectionsDetails";
import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { Resource } from "@prisma/client";
import { redirect } from "next/navigation";

const SectionDetailsPage = async ({
  params,
}: {
  params: { courseId: string; sectionId: string };
}) => {
  const { courseId, sectionId } = params;
  const { userId } = auth();

  if (!userId) {
    return redirect("/sign-in");
  }

  try {
    const course = await db.course.findUnique({
      where: { id: courseId, isPublished: true },
      include: { sections: { where: { isPublished: true } } },
    });

    if (!course) return redirect("/");

    const section = await db.section.findUnique({
      where: { id: sectionId, courseId, isPublished: true },
    });

    if (!section) return redirect(`/courses/${courseId}/overview`);

    const purchase = await db.purchase.findUnique({
      where: { customerId_courseId: { customerId: userId, courseId } },
    }).catch(() => null);

    let muxData = null;
    let resources: Resource[] = [];
    muxData = await db.muxData.findUnique({ where: { sectionId } }).catch(() => null);
    resources = await db.resource.findMany({ where: { sectionId } }).catch(() => []);

    const progress = await db.progress.findUnique({
      where: { studentId_sectionId: { studentId: userId, sectionId } },
    }).catch(() => null);

    return (
      <SectionsDetails
        course={course}
        section={section}
        purchase={purchase}
        muxData={muxData}
        resources={resources}
        progress={progress}
      />
    );
  } catch (err) {
    console.log("[SectionDetailsPage]", err);
    return <div className="p-6 max-w-4xl"><h1 className="text-2xl font-bold mb-2">Lesson unavailable</h1><p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">Unable to load this lesson because the database is unreachable or not synced. Check your database connection and run Prisma migrations/push.</p></div>;
  }
};

export default SectionDetailsPage;
