import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AssignmentEditor from "@/components/assignments/AssignmentEditor";
import GradeForm from "@/components/assignments/GradeForm";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { getUserNames } from "@/lib/users";

const labels = { SUBMITTED: "To grade", GRADED: "Graded", RETURNED: "Waiting for changes" };

/** Edits an assignment and grades the work, or creates one when the id is "new". */
const AssignmentPage = async (props: { params: Promise<{ courseId: string; assignmentId: string }> }) => {
  const { courseId, assignmentId } = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  const isNew = assignmentId === "new";
  const course = await db.course.findUnique({ where: { id: courseId, instructorId: userId }, select: { id: true } });
  if (!course) return redirect("/instructor/courses");

  const assignment = isNew
    ? null
    : await db.assignment.findUnique({ where: { id: assignmentId, courseId }, include: { submissions: { orderBy: { submittedAt: "asc" } } } });
  if (!isNew && !assignment) return redirect(`/instructor/courses/${courseId}/assignments`);
  const names = await getUserNames(assignment?.submissions.map((item) => item.studentId) || []);

  return (
    <div className="px-10 py-6 max-w-3xl space-y-8">
      <h1 className="text-xl font-bold">{assignment ? "Edit assignment" : "New assignment"}</h1>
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
                isPublished: assignment.isPublished,
              }
            : undefined
        }
      />
      {assignment && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Student work</h2>
          {assignment.submissions.length === 0 && <p className="text-muted-foreground">Nobody has handed anything in yet.</p>}
          {assignment.submissions.map((item) => (
            <article key={item.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{names.get(item.studentId) || "Student"}</p>
                <div className="flex gap-2">
                  {assignment.dueAt && item.submittedAt > assignment.dueAt && <Badge variant="destructive">Late</Badge>}
                  <Badge variant="outline">{labels[item.status]}</Badge>
                </div>
              </div>
              {item.content && <p className="text-sm whitespace-pre-wrap">{item.content}</p>}
              {item.fileUrl && <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open attached file</a>}
              <GradeForm key={item.updatedAt.toISOString()} submissionId={item.id} points={assignment.points} grade={item.grade} feedback={item.feedback || ""} />
            </article>
          ))}
        </section>
      )}
    </div>
  );
};

export default AssignmentPage;
