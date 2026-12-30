import { auth } from "@clerk/nextjs/server";
import CourseTabs from "@/components/instructor/CourseTabs";
import { db } from "@/lib/db";

/** The course's name and tabs stay in place on every page about it. */
const InstructorCourseLayout = async ({ children, params }: { children: React.ReactNode; params: Promise<{ courseId: string }> }) => {
  const [{ courseId }, { userId }] = await Promise.all([params, auth()]);
  const course = userId ? await db.course.findUnique({ where: { id: courseId, instructorId: userId }, select: { title: true } }) : null;
  // Each page sends people away from courses that aren't theirs
  if (!course) return children;

  return (
    <>
      <div className="mx-auto w-full max-w-[1400px] space-y-2 px-4 pt-6 md:px-8">
        <p className="font-bold">{course.title}</p>
        <CourseTabs courseId={courseId} />
      </div>
      {children}
    </>
  );
};

export default InstructorCourseLayout;
