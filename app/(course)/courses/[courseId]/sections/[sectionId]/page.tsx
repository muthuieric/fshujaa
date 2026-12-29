import { auth } from "@clerk/nextjs/server";
import { Lock } from "lucide-react";
import { redirect } from "next/navigation";

import EnrollButton from "@/components/courses/EnrollButton";
import SectionMenu from "@/components/layout/SectionMenu";
import SectionsDetails from "@/components/sections/SectionsDetails";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";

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

  // Only menu fields for the other lessons: this object is sent to the browser
  const course = await db.course.findUnique({
    where: { id: courseId, isPublished: true },
    select: {
      id: true,
      title: true,
      price: true,
      instructorId: true,
      sections: {
        where: { isPublished: true },
        orderBy: { position: "asc" },
        select: { id: true, title: true },
      },
    },
  });

  if (!course) return redirect("/");

  const section = await db.section.findUnique({
    where: { id: sectionId, courseId, isPublished: true },
  });

  if (!section) return redirect(`/courses/${courseId}/overview`);

  const { hasAccess } = await getCourseAccess(userId, course);

  if (!hasAccess && !section.isFree) {
    return (
      <div className="px-6 py-4 flex flex-col gap-5">
        <div className="flex justify-between items-center gap-3">
          <h1 className="text-2xl font-bold">{section.title}</h1>
          <SectionMenu course={course} />
        </div>
        <div className="border rounded-lg p-8 flex flex-col items-center gap-4 text-center">
          <Lock className="h-8 w-8 text-shujaa" />
          <p>Buy this course to unlock all its lessons, files and certificate.</p>
          <EnrollButton courseId={course.id} price={course.price} />
        </div>
      </div>
    );
  }

  const [muxData, resources, progress] = await Promise.all([
    db.muxData.findUnique({ where: { sectionId } }),
    db.resource.findMany({ where: { sectionId } }),
    db.progress.findUnique({ where: { studentId_sectionId: { studentId: userId, sectionId } } }),
  ]);

  return (
    <SectionsDetails
      course={course}
      section={section}
      hasAccess={hasAccess}
      muxData={muxData}
      resources={resources}
      progress={progress}
    />
  );
};

export default SectionDetailsPage;
