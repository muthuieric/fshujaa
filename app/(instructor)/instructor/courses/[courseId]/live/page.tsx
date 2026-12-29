import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CourseTabs from "@/components/instructor/CourseTabs";
import { CancelLiveClass, LiveClassForm } from "@/components/live/LiveClassForm";
import { formatDateTime, getUpcoming } from "@/lib/calendar";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { contains, paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { db } from "@/lib/db";

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["all", "All"], ["upcoming", "Upcoming"], ["past", "Started already"]] },
  { name: "sort", label: "Sort by", options: [["latest", "Latest date"], ["earliest", "Earliest date"]] },
];

const LiveClassesPage = async (props: { params: Promise<{ courseId: string }>; searchParams: SearchParams }) => {
  const [{ courseId }, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const course = await db.course.findUnique({
    where: { id: courseId, instructorId: userId },
    select: { id: true },
  });
  if (!course) return redirect("/instructor/courses");

  const status = pick(search.status, ["all", "upcoming", "past"]);
  const now = new Date();
  const where = {
    courseId: courseId,
    ...(status === "all" ? {} : { startsAt: status === "upcoming" ? { gt: now } : { lte: now } }),
    ...(search.q ? { title: contains(search.q) } : {}),
  };
  const list = paginate(await db.liveClass.count({ where }), search.page, 20);
  const liveClasses = await db.liveClass.findMany({
    where,
    orderBy: [{ startsAt: pick(search.sort, ["latest", "earliest"]) === "earliest" ? "asc" : "desc" }, { id: "asc" }],
    skip: list.skip,
    take: list.take,
  });
  const upcoming = new Set(getUpcoming(liveClasses).map((live) => live.id));

  return (
    <div className="px-6 md:px-10 py-6 space-y-6 max-w-4xl">
      <CourseTabs courseId={course.id} />
      <h1 className="text-xl font-bold">Live classes</h1>
      <LiveClassForm courseId={course.id} />
      <ListControls search={search} filters={filters} searchLabel="Search titles" />
      {liveClasses.map((live) => (
        <div key={live.id} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4">
          <div>
            <p className="font-semibold">{live.title}</p>
            <p className="text-sm text-muted-foreground">{formatDateTime(live.startsAt)} · {live.durationMinutes} minutes{upcoming.has(live.id) ? "" : " · Finished"}</p>
          </div>
          <CancelLiveClass classId={live.id} isOver={!upcoming.has(live.id)} />
        </div>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default LiveClassesPage;
