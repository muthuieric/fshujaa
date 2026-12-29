import CourseSideBar from "@/components/layout/CourseSideBar";
import Topbar from "@/components/layout/Topbar";
import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const CourseDetailsLayout = async (props: {
  children: React.ReactNode;
  params: Promise<{ courseId: string }>;
}) => {
  const { children } = props;
  const params = await props.params;
  const { userId } = await auth();

  const course = await db.course.findUnique({
    where: {
      id: params.courseId,
    },
    include: {
      sections: {
        where: {
          isPublished: true,
        },
        orderBy: {
          position: "asc",
        },
      },
    },
  });

  // Drafts are for their instructor only
  if (!course || (!course.isPublished && course.instructorId !== userId)) {
    return redirect("/");
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Topbar />
      <div className="flex-1 flex">
        <CourseSideBar course={course} studentId={userId} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
};

export default CourseDetailsLayout;
