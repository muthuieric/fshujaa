import { notFound } from "next/navigation";
import Page from "@/components/layout/Page";

import ReviewActions from "@/components/admin/ReviewActions";
import LessonVideo from "@/components/sections/LessonVideo";
import ReadText from "@/components/custom/ReadText";
import { isFreeCourse } from "@/lib/access";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/formatPrice";
import { asOptions } from "@/lib/quiz";
import { cleanHtml } from "@/lib/richText";
import { requirePage } from "@/lib/roles";

const ReviewCoursePage = async (props: { params: Promise<{ courseId: string }> }) => {
  await requirePage("approvals:manage");
  const { courseId } = await props.params;

  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      category: true,
      sections: { where: { isPublished: true }, orderBy: { position: "asc" }, include: { muxData: true, resources: true } },
      quizzes: { where: { isPublished: true }, include: { questions: { orderBy: { position: "asc" } } } },
      assignments: { where: { isPublished: true } },
    },
  });
  if (!course) return notFound();

  return (
    <Page
      title={course.title}
      back={{ href: "/admin/courses", label: "Courses" }}
      description={
        <>
          {course.subtitle && <p>{course.subtitle}</p>}
          <p>{course.category.name}. {isFreeCourse(course) ? "Free" : formatPrice(course.price!)}</p>
        </>
      }
    >
      <div className="border rounded-md p-4 bg-wall flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium">
          {course.isPublished ? "This course is live." : course.reviewStatus === "PENDING" ? "Waiting for your review." : "Not published."}
        </p>
        <ReviewActions
          url={`/api/admin/courses/${course.id}`}
          approveLabel="Approve and publish"
          rejectLabel={course.isPublished ? "Take down" : "Ask for changes"}
          showApprove={!course.isPublished}
        />
      </div>

      <ReadText html={cleanHtml(course.description)} />

      {course.sections.map((section, index) => (
        <section key={section.id} className="border rounded-md p-4 space-y-3">
          <h2 className="text-lg font-bold">{index + 1}. {section.title}</h2>
          <ReadText html={cleanHtml(section.description)} />
          <LessonVideo playbackId={section.muxData?.playbackId} youtubeUrl={section.youtubeUrl} title={section.title} />
          {section.resources.map((resource) => (
            <a key={resource.id} href={resource.fileUrl} target="_blank" rel="noopener noreferrer" className="block underline text-sm">{resource.name}</a>
          ))}
        </section>
      ))}

      {course.quizzes.map((quiz) => (
        <section key={quiz.id} className="border rounded-md p-4 space-y-3">
          <h2 className="text-lg font-bold">Quiz: {quiz.title}</h2>
          {quiz.questions.map((question) => (
            <div key={question.id}>
              <p className="font-medium">{question.prompt}</p>
              <ul className="list-disc pl-5 text-sm">
                {asOptions(question.options).map((option, i) => (
                  <li key={i}>{option}{(question.correctAnswer as number[]).includes(i) && " ✓"}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      {course.assignments.map((assignment) => (
        <section key={assignment.id} className="border rounded-md p-4 space-y-2">
          <h2 className="text-lg font-bold">Assignment: {assignment.title}</h2>
          <p className="text-sm whitespace-pre-wrap">{assignment.description}</p>
        </section>
      ))}
    </Page>
  );
};

export default ReviewCoursePage;
