import Link from "next/link";
import { notFound } from "next/navigation";

import ReportActions from "@/components/admin/ReportActions";
import ReviewActions from "@/components/admin/ReviewActions";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const AdminPage = async () => {
  if (!(await isAdmin())) return notFound();

  const [reports, instructors, courses] = await Promise.all([
    db.report.findMany({
      where: { resolvedAt: null },
      orderBy: { createdAt: "asc" },
      include: {
        discussion: { select: { body: true, title: true, authorId: true, course: { select: { title: true } } } },
        review: { select: { comment: true, studentId: true, course: { select: { title: true } } } },
      },
    }),
    db.instructor.findMany({ orderBy: { createdAt: "asc" } }),
    db.course.findMany({
      where: { OR: [{ reviewStatus: "PENDING" }, { isPublished: true }] },
      orderBy: { updatedAt: "asc" },
      select: { id: true, title: true, instructorId: true, reviewStatus: true },
    }),
  ]);
  const names = await getUserNames([
    ...courses.map((course) => course.instructorId),
    ...reports.flatMap((report) => report.discussion?.authorId ?? report.review?.studentId ?? []),
  ]);
  const pendingInstructors = instructors.filter((i) => i.status === "PENDING");
  const pendingCourses = courses.filter((c) => c.reviewStatus === "PENDING");
  const approvedInstructors = instructors.filter((i) => i.status === "APPROVED");
  const liveCourses = courses.filter((c) => c.reviewStatus !== "PENDING");

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Courses to review</h1>
        {pendingCourses.length === 0 && <p className="text-muted-foreground">Nothing waiting.</p>}
        {pendingCourses.map((course) => (
          <Link key={course.id} href={`/admin/courses/${course.id}`} className="flex justify-between gap-3 border rounded-lg p-4 hover:bg-[#FFF8EB]">
            <span className="font-semibold">{course.title}</span>
            <span className="text-sm text-muted-foreground">{names.get(course.instructorId) || "Unknown"}</span>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">People who want to teach</h2>
        {pendingInstructors.length === 0 && <p className="text-muted-foreground">No applications waiting.</p>}
        {pendingInstructors.map((instructor) => (
          <div key={instructor.userId} className="border rounded-lg p-4 space-y-3">
            <div>
              <p className="font-semibold">{instructor.name}</p>
              <p className="text-sm text-muted-foreground">{instructor.email}</p>
            </div>
            <p className="text-sm whitespace-pre-wrap">{instructor.bio}</p>
            <ReviewActions url={`/api/admin/instructors/${instructor.userId}`} />
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Reported posts</h2>
        {reports.length === 0 && <p className="text-muted-foreground">Nothing reported.</p>}
        {reports.map((report) => (
          <div key={report.id} className="border rounded-lg p-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              {names.get(report.discussion?.authorId ?? report.review?.studentId ?? "") || "Unknown"} · {report.review ? "Review of" : "Discussion in"}{" "}
              {(report.discussion ?? report.review)?.course.title}
            </p>
            <p className="whitespace-pre-wrap">{report.discussion ? [report.discussion.title, report.discussion.body].filter(Boolean).join("\n") : report.review?.comment}</p>
            <p className="text-sm"><span className="font-medium">Why it was reported:</span> {report.reason}</p>
            <ReportActions reportId={report.id} />
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Live courses</h2>
        {liveCourses.map((course) => (
          <Link key={course.id} href={`/admin/courses/${course.id}`} className="flex justify-between gap-3 border rounded-lg p-3 hover:bg-[#FFF8EB]">
            <span>{course.title}</span>
            <Badge variant="outline">{names.get(course.instructorId) || "Unknown"}</Badge>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Approved instructors</h2>
        {approvedInstructors.map((instructor) => (
          <div key={instructor.userId} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-3">
            <span>{instructor.name} <span className="text-sm text-muted-foreground">{instructor.email}</span></span>
            <ReviewActions url={`/api/admin/instructors/${instructor.userId}`} showApprove={false} rejectLabel="Remove access" />
          </div>
        ))}
        <p className="text-sm text-muted-foreground">
          Removing access stops someone creating or editing courses. Their live courses stay up for students until you take them down.
        </p>
      </section>
    </div>
  );
};

export default AdminPage;
