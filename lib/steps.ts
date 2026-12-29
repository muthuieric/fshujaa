type CourseSteps = {
  id: string;
  sections: { id: string; title: string; progress: { isCompleted: boolean }[] }[];
  quizzes: { id: string; title: string; attempts: { id: string }[] }[];
};

/** The first unfinished lesson, then the first quiz not yet passed. Null when everything is done. */
export function getNextStep(course: CourseSteps) {
  const section = course.sections.find(({ progress }) => !progress.some((item) => item.isCompleted));
  if (section) return { title: section.title, href: `/courses/${course.id}/sections/${section.id}` };

  const quiz = course.quizzes.find(({ attempts }) => attempts.length === 0);
  if (quiz) return { title: quiz.title, href: `/courses/${course.id}/quizzes/${quiz.id}` };

  return null;
}
