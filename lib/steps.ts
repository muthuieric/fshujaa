type Lesson = { progress?: { isCompleted: boolean }[] };
type Quiz = { attempts: { id: string }[] };

type CourseSteps = {
  id: string;
  sections: (Lesson & { id: string; title: string })[];
  quizzes: (Quiz & { id: string; title: string })[];
};

const isLessonDone = ({ progress }: Lesson) => !!progress?.some((item) => item.isCompleted);
const isQuizPassed = ({ attempts }: Quiz) => attempts.length > 0;

/**
 * How far one student is through a course. A certificate needs every lesson and every quiz,
 * so both count, and 100% always means the course is finished.
 */
export function getStepProgress({ sections, quizzes = [] }: { sections: Lesson[]; quizzes?: Quiz[] }) {
  const steps = [...sections.map(isLessonDone), ...quizzes.map(isQuizPassed)];
  const done = steps.filter(Boolean).length;
  const lessonsDone = sections.filter(isLessonDone).length;
  return {
    /** One entry per lesson, then per quiz, in order. */
    steps,
    percent: steps.length ? Math.floor((done / steps.length) * 100) : 0,
    lessons: sections.length,
    lessonsDone,
    lessonsLeft: sections.length - lessonsDone,
    quizzesLeft: quizzes.filter((quiz) => !isQuizPassed(quiz)).length,
  };
}

/** The first unfinished lesson, then the first quiz not yet passed. Null when everything is done. */
export function getNextStep(course: CourseSteps) {
  const section = course.sections.find((item) => !isLessonDone(item));
  if (section) return { title: section.title, href: `/courses/${course.id}/sections/${section.id}` };

  const quiz = course.quizzes.find((item) => !isQuizPassed(item));
  if (quiz) return { title: quiz.title, href: `/courses/${course.id}/quizzes/${quiz.id}` };

  return null;
}
