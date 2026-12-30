import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import SubmissionForm from "@/components/assignments/SubmissionForm";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { getLanguage, getT } from "@/lib/i18n/server";

const AssignmentPage = async (props: { params: Promise<{ courseId: string; assignmentId: string }> }) => {
  const { courseId, assignmentId } = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect(`/sign-in?redirect_url=${encodeURIComponent(`/courses/${courseId}/assignments/${assignmentId}`)}`);
  const [t, language] = await Promise.all([getT(), getLanguage()]);

  const assignment = await db.assignment.findUnique({
    where: { id: assignmentId, courseId, isPublished: true, course: { isPublished: true } },
    include: { course: { select: { id: true, instructorId: true, price: true } }, submissions: { where: { studentId: userId } } },
  });
  const overview = `/courses/${courseId}/overview`;
  if (!assignment) return redirect(overview);
  const { hasAccess, isInstructor } = await getCourseAccess(userId, assignment.course);
  if (!hasAccess) return redirect(overview);

  const submission = assignment.submissions[0];
  const needed = Math.ceil((assignment.passScore * assignment.points) / 100);
  const due = assignment.dueAt?.toLocaleDateString(language === "sw" ? "sw-KE" : "en-KE", { dateStyle: "long", timeZone: "Africa/Nairobi" });

  return (
    <div className="px-6 py-4 max-w-3xl space-y-5">
      <Link href={overview} className="text-sm underline md:hidden">{t("Back to course")}</Link>
      <div>
        <h1 className="text-2xl font-bold">{assignment.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t("Points: {points}", { points: assignment.points })}. {t("You need {count} to pass.", { count: needed })}{due && ` ${t("Due {date}", { date: due })}.`}
        </p>
      </div>
      <p className="whitespace-pre-wrap">{assignment.description}</p>

      {submission && (
        <div role="status" className="border rounded-lg p-4 bg-wall space-y-2">
          <p className="font-semibold">
            {submission.status === "GRADED"
              ? t("Your grade: {grade} out of {points}", { grade: submission.grade ?? 0, points: assignment.points })
              : t(submission.status === "RETURNED" ? "Your instructor asked for changes" : "Handed in. Waiting for your instructor.")}
          </p>
          {submission.status === "RETURNED" && submission.grade !== null && (
            <p>{t("You got {grade} out of {points}. Improve your work and hand it in again.", { grade: submission.grade, points: assignment.points })}</p>
          )}
          {submission.feedback && submission.status !== "SUBMITTED" && <p className="text-sm whitespace-pre-wrap">{submission.feedback}</p>}
        </div>
      )}

      {isInstructor ? (
        <Link href={`/instructor/courses/${courseId}/assignments/${assignment.id}`} className="underline">Grade student work</Link>
      ) : submission?.status === "GRADED" ? (
        <div className="space-y-2">
          <p className="whitespace-pre-wrap text-sm">{submission.content}</p>
          {submission.fileUrl && <a href={submission.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">{t("Open attached file")}</a>}
        </div>
      ) : (
        <SubmissionForm assignmentId={assignment.id} userId={userId} content={submission?.content || ""} fileUrl={submission?.fileUrl || ""} isResubmit={!!submission} />
      )}
    </div>
  );
};

export default AssignmentPage;
