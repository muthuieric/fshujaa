import type { QuizInput } from "@/lib/quiz";
import { firstAi } from "@/lib/sampleData/aiCourse";
import { assignment, course, lessons, quiz } from "@/lib/sampleData/firstWebPage";
import { computerBasics, firstJavaScript, onlineSafety, posterDesign } from "@/lib/sampleData/moreCourses";

export type SampleCourse = {
  course: { id: string; title: string; subtitle: string; description: string; category: string; subCategory: string; level: string };
  lessons: { title: string; html: string; practice?: string; titleSw?: string; htmlSw?: string }[];
  quiz: QuizInput;
  assignment?: { title: string; description: string; points?: number };
};

const firstWebPage: SampleCourse = { course, lessons, quiz, assignment };

/** Complete free courses. Their pictures are in public/covers, named after the id. */
export const sampleCourses = [posterDesign, onlineSafety, computerBasics, firstJavaScript, firstWebPage, firstAi];

/** Written after the live site first got its sample data. The next deployment adds each of them once. */
export const laterCourses = [firstAi];

export const samplePath = {
  id: "sample-path-web",
  title: "From your first click to your first website",
  description: "Start with the computer itself, learn to stay safe online, then build web pages that do something. No experience needed.",
  courseIds: [computerBasics, onlineSafety, firstWebPage, firstJavaScript].map((item) => item.course.id),
};
