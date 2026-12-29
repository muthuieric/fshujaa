import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";
import CourseDiscussions from "@/components/discussions/CourseDiscussions";

export default async function DiscussionsPage({ params }: { params: { courseId: string } }) {
  const { userId } = auth();
  if (!userId) return redirect("/sign-in");

  let course: any = null;
  try {
    course = await db.course.findUnique({ where: { id: params.courseId, isPublished: true } });
  } catch (err) {
    console.log("[DiscussionsPage]", err);
    return <div className="p-6 max-w-4xl"><h1 className="text-2xl font-bold mb-2">Discussions</h1><p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">Unable to load discussions because the database is unreachable or not synced. Check your database connection and run Prisma migrations/push.</p></div>;
  }

  if (!course) return redirect("/");
  if (!(await getCourseAccess(userId, course)).hasAccess) return redirect(`/courses/${course.id}/overview`);
  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-4">{course.title} — Discussions</h1>
      <CourseDiscussions courseId={params.courseId} />
    </div>
  );
}
