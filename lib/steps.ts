type Lesson = { progress?: { isCompleted: boolean }[] };
type Quiz = { attempts: { id: string }[] };
type Assignment = { submissions: { status: string }[] };
type Named = { id: string; title: string };

type CourseSteps = {
  id: string;
  sections: (Lesson & Named)[];
  quizzes: (Quiz & Named)[];
  assignments: (Assignment & Named)[];
};

/** The part of a course query that shows how one student is doing in its assignments. */
export const assignmentSteps = (studentId: string) => ({
  where: { isPublished: true },
  orderBy: { createdAt: "asc" as const },
  select: { id: true, title: true, submissions: { where: { studentId }, select: { status: true } } },
});

const isLessonDone = ({ progress }: Lesson) => !!progress?.some((item) => item.isCompleted);
const isQuizPassed = ({ attempts }: Quiz) => attempts.length > 0;
// Work below the pass mark goes back to the student, so graded work has always passed
const isAssignmentPassed = ({ submissions }: Assignment) => submissions[0]?.status === "GRADED";
const isWaitingForGrade = ({ submissions }: Assignment) => submissions[0]?.status === "SUBMITTED";

/**
 * How far one student is through a course. A certificate needs every lesson, quiz and assignment,
 * so all of them count, and 100% always means the course is finished.
 */
export function getStepProgress({ sections, quizzes = [], assignments = [] }: { sections: Lesson[]; quizzes?: Quiz[]; assignments?: Assignment[] }) {
  const steps = [...sections.map(isLessonDone), ...quizzes.map(isQuizPassed), ...assignments.map(isAssignmentPassed)];
  const done = steps.filter(Boolean).length;
  const lessonsDone = sections.filter(isLessonDone).length;
  const waiting = assignments.filter(isWaitingForGrade).length;
  return {
    /** One entry per lesson, then per quiz, then per assignment, in order. */
    steps,
    percent: steps.length ? Math.floor((done / steps.length) * 100) : 0,
    lessons: sections.length,
    lessonsDone,
    lessonsLeft: sections.length - lessonsDone,
    quizzesLeft: quizzes.filter((quiz) => !isQuizPassed(quiz)).length,
    /** Not handed in yet, or sent back for changes. */
    assignmentsLeft: assignments.filter((item) => !isAssignmentPassed(item)).length - waiting,
    /** Handed in, and not marked yet. */
    assignmentsWaiting: waiting,
  };
}

/** The first unfinished lesson, then quiz, then assignment. Null when there's nothing left for the student to do. */
export function getNextStep(course: CourseSteps) {
  const link = (kind: string, { id, title }: Named) => ({ title, href: `/courses/${course.id}/${kind}/${id}` });

  const section = course.sections.find((item) => !isLessonDone(item));
  if (section) return link("sections", section);

  const quiz = course.quizzes.find((item) => !isQuizPassed(item));
  if (quiz) return link("quizzes", quiz);

  const assignment = course.assignments.find((item) => !isAssignmentPassed(item) && !isWaitingForGrade(item));
  if (assignment) return link("assignments", assignment);

  return null;
}
