import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CourseTabs from "@/components/instructor/CourseTabs";
import { CancelLiveClass, LiveClassForm } from "@/components/live/LiveClassForm";
import { formatDateTime, getUpcoming } from "@/lib/calendar";
import { db } from "@/lib/db";

const LiveClassesPage = async (props: { params: Promise<{ courseId: string }> }) => {
  const { courseId } = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: { id: true, liveClasses: { orderBy: { startsAt: "desc" } } },
  });
  if (!course) return redirect("/instructor/courses");
  const upcoming = new Set(getUpcoming(course.liveClasses).map((live) => live.id));

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 max-w-4xl">
      <CourseTabs courseId={course.id} />
      <h1 className="text-xl font-bold">Live classes</h1>
      <LiveClassForm courseId={course.id} />
      {course.liveClasses.map((live) => (
        <div key={live.id} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4">
          <div>
            <p className="font-semibold">{live.title}</p>
            <p className="text-sm text-muted-foreground">{formatDateTime(live.startsAt)} · {live.durationMinutes} minutes{upcoming.has(live.id) ? "" : " · Finished"}</p>
          </div>
          <CancelLiveClass classId={live.id} isOver={!upcoming.has(live.id)} />
        </div>
      ))}
    </div>
  );
};

export default LiveClassesPage;
