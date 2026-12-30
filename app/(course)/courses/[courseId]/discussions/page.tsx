import { getT } from "@/lib/i18n/server";
import Page from "@/components/layout/Page";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";
import CourseDiscussions from "@/components/discussions/CourseDiscussions";

export default async function DiscussionsPage(props: { params: Promise<{ courseId: string }> }) {
  const params = await props.params;
  const { userId } = await auth();
  if (!userId) return redirect(`/sign-in?redirect_url=${encodeURIComponent(`/courses/${params.courseId}/discussions`)}`);
  const t = await getT();

  let course: any = null;
  try {
    course = await db.course.findUnique({ where: { id: params.courseId, isPublished: true } });
  } catch (err) {
    console.log("[DiscussionsPage]", err);
    return <Page title={t("Discussions & Q&A")} narrow><p className="note">{t("Something went wrong!")}</p></Page>;
  }

  if (!course) return redirect("/");
  if (!(await getCourseAccess(userId, course)).hasAccess) return redirect(`/courses/${course.id}/overview`);
  return (
    <Page title={t("Discussions & Q&A")} description={course.title} narrow>
      <CourseDiscussions courseId={params.courseId} />
    </Page>
  );
}
