import { auth } from "@clerk/nextjs/server";
import Page from "@/components/layout/Page";
import { redirect } from "next/navigation";
import AssignmentEditor from "@/components/assignments/AssignmentEditor";
import GradeForm from "@/components/assignments/GradeForm";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import type { Prisma } from "@prisma/client";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { getUserNames, searchUsers } from "@/lib/users";

const labels = { SUBMITTED: "To grade", GRADED: "Graded", RETURNED: "Waiting for changes" };

const filters: ListFilter[] = [
  { name: "status", label: "Show", options: [["", "All"], ...Object.entries(labels)] },
  { name: "sort", label: "Sort by", options: [["oldest", "Handed in first"], ["newest", "Handed in last"]] },
];

/** Edits an assignment and grades the work, or creates one when the id is "new". */
const AssignmentPage = async (props: { params: Promise<{ courseId: string; assignmentId: string }>; searchParams: SearchParams }) => {
  const [{ courseId, assignmentId }, search] = await Promise.all([props.params, readSearch(props.searchParams)]);
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const isNew = assignmentId === "new";
  const course = await db.course.findUnique({ where: { id: courseId, instructorId: userId }, select: { id: true } });
  if (!course) return redirect("/instructor/courses");

  const assignment = isNew
    ? null
    : await db.assignment.findUnique({ where: { id: assignmentId, courseId } });
  if (!isNew && !assignment) return redirect(`/instructor/courses/${courseId}/assignments`);

  const status = pick(search.status, ["", "SUBMITTED", "RETURNED", "GRADED"]);
  const where: Prisma.SubmissionWhereInput = { assignmentId, ...(status ? { status } : {}) };
  if (search.q) {
    // Names are kept by Clerk, so look those up first
    const everyone = await db.submission.findMany({ where: { assignmentId }, select: { studentId: true } });
    where.studentId = { in: await searchUsers(everyone.map((item) => item.studentId), search.q) };
  }
  const list = paginate(isNew ? 0 : await db.submission.count({ where }), search.page, 10);
  const submissions = isNew
    ? []
    : await db.submission.findMany({
        where,
        orderBy: [{ submittedAt: pick(search.sort, ["oldest", "newest"]) === "newest" ? "desc" : "asc" }, { id: "asc" }],
        skip: list.skip,
        take: list.take,
      });
  const names = await getUserNames(submissions.map((item) => item.studentId));

  return (
    <Page title={assignment ? "Edit assignment" : "New assignment"} back={{ href: `/instructor/courses/${courseId}/assignments`, label: "All assignments" }} narrow>
      <AssignmentEditor
        courseId={courseId}
        assignmentId={assignment?.id}
        initial={
          assignment
            ? {
                title: assignment.title,
                description: assignment.description || "",
                dueDate: assignment.dueAt ? assignment.dueAt.toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" }) : "",
                points: assignment.points,
                passScore: assignment.passScore,
                isPublished: assignment.isPublished,
              }
            : undefined
        }
      />
      {assignment && (
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold">Student work</h2>
          <ListControls search={search} filters={filters} searchLabel="Search names" />
          {submissions.length === 0 && <p className="note">No work here.</p>}
          {submissions.map((item) => (
            <article key={item.id} className="border rounded-md p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{names.get(item.studentId) || "Student"}</p>
                <div className="flex gap-2">
                  {assignment.dueAt && item.submittedAt > assignment.dueAt && <Badge variant="destructive">Late</Badge>}
                  <Badge variant="outline">{labels[item.status]}</Badge>
                </div>
              </div>
              {item.content && <p className="text-sm whitespace-pre-wrap">{item.content}</p>}
              {item.fileUrl && <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open attached file</a>}
              <GradeForm key={item.updatedAt.toISOString()} submissionId={item.id} points={assignment.points} passScore={assignment.passScore} grade={item.grade} feedback={item.feedback || ""} />
            </article>
          ))}
          <Pagination {...list} search={search} />
        </section>
      )}
    </Page>
  );
};

export default AssignmentPage;
