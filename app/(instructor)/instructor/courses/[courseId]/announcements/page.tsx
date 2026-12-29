import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AnnouncementForm from "@/components/instructor/AnnouncementForm";
import CourseTabs from "@/components/instructor/CourseTabs";
import { db } from "@/lib/db";

const AnnouncementsPage = async (props: { params: Promise<{ courseId: string }> }) => {
  const { courseId } = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: { id: true, announcements: { orderBy: { createdAt: "desc" } }, _count: { select: { enrollments: true } } },
  });
  if (!course) return redirect("/instructor/courses");

  return (
    <div className="px-10 py-6 space-y-6 max-w-4xl">
      <CourseTabs courseId={course.id} />
      <h1 className="text-xl font-bold">Announcements</h1>
      <AnnouncementForm courseId={course.id} studentCount={course._count.enrollments} />
      {course.announcements.map((item) => (
        <article key={item.id} className="border rounded-lg p-4">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="text-sm text-muted-foreground">{item.createdAt.toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" })}</p>
          <p className="mt-2 text-sm whitespace-pre-wrap">{item.body}</p>
        </article>
      ))}
    </div>
  );
};

export default AnnouncementsPage;
