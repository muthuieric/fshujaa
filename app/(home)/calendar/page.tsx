import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import LiveClassCard from "@/components/live/LiveClassCard";
import { formatDateTime, getUpcoming, startedRecently } from "@/lib/calendar";
import { asUser } from "@/lib/asUser";
import { paginate, readSearch, type SearchParams } from "@/lib/listing";
import type { Prisma } from "@prisma/client";
import Pagination from "@/components/custom/Pagination";
import { getLanguage, getT } from "@/lib/i18n/server";

const CalendarPage = async (props: { searchParams: SearchParams }) => {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");
  const [t, language] = await Promise.all([getT(), getLanguage()]);

  const myCourse = {
    isPublished: true,
    OR: [{ enrollments: { some: { studentId: userId } } }, { purchases: { some: { customerId: userId } } }],
  };
  const search = await readSearch(props.searchParams);
  const toDo = {
    isPublished: true,
    dueAt: { not: null },
    course: myCourse,
    submissions: { none: { studentId: userId, status: { in: ["SUBMITTED", "GRADED"] } } },
  } satisfies Prisma.AssignmentWhereInput;
  const { classes, assignments, ...list } = await asUser(userId, async (tx) => {
    const list = paginate(await tx.assignment.count({ where: toDo }), search.page);
    const classes = await tx.liveClass.findMany({
      where: { startsAt: { gt: startedRecently() }, course: { OR: [myCourse, { instructorId: userId }] } },
      orderBy: { startsAt: "asc" },
      take: 50,
      include: { course: { select: { title: true } } },
    });
    // Work that still needs handing in, including anything overdue
    const assignments = await tx.assignment.findMany({
      where: toDo,
      orderBy: [{ dueAt: "asc" }, { id: "asc" }],
      skip: list.skip,
      take: list.take,
      select: { id: true, title: true, dueAt: true, course: { select: { id: true, title: true } } },
    });
    return { classes, assignments, ...list };
  });
  const upcoming = getUpcoming(classes);
  const now = new Date();

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
      <h1 className="text-3xl font-extrabold">{t("Calendar")}</h1>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("Live classes")}</h2>
        {upcoming.length === 0 && <p className="text-muted-foreground">{t("No live classes coming up.")}</p>}
        {upcoming.map((live) => <LiveClassCard key={live.id} live={live} courseTitle={live.course.title} />)}
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("Assignments to hand in")}</h2>
        {assignments.length === 0 && <p className="text-muted-foreground">{t("Nothing due.")}</p>}
        {assignments.map((item) => (
          <Link key={item.id} href={`/courses/${item.course.id}/assignments/${item.id}`} className="flex flex-wrap justify-between gap-2 border rounded-lg p-4 hover:bg-wall">
            <span>
              <span className="block font-semibold">{item.title}</span>
              <span className="block text-sm text-muted-foreground">{item.course.title}</span>
            </span>
            <span className={`text-sm ${item.dueAt! < now ? "text-red-700 font-medium" : ""}`}>
              {t(item.dueAt! < now ? "Overdue: {date}" : "Due {date}", { date: formatDateTime(item.dueAt!, language) })}
            </span>
          </Link>
        ))}
        <Pagination {...list} search={search} />
      </section>
    </div>
  );
};

export default CalendarPage;
