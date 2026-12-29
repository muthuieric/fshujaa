import { z } from "zod";

const questionSchema = z
  .object({
    prompt: z.string().trim().min(1, "Every question needs text"),
    type: z.enum(["MCQ", "MULTI_SELECT"]),
    options: z.array(z.string().trim().min(1, "Options can't be empty")).min(2, "Add at least 2 options").max(8),
    // Positions of the correct options
    correctAnswer: z.array(z.number().int().min(0)).min(1, "Mark the correct answer"),
    explanation: z.string().trim().max(2000).optional(),
  })
  .refine((q) => q.correctAnswer.every((i) => i < q.options.length), "Mark the correct answer")
  .refine((q) => q.type === "MULTI_SELECT" || q.correctAnswer.length === 1, "Pick one correct answer");

export const quizSchema = z.object({
  title: z.string().trim().min(2, "The quiz needs a title").max(200),
  description: z.string().trim().max(2000).optional(),
  passScore: z.number().int().min(1, "Pass mark must be 1 to 100").max(100, "Pass mark must be 1 to 100"),
  isPublished: z.boolean(),
  // Minutes, or empty for no limit
  timeLimit: z.number().int().min(1, "The time limit must be 1 to 300 minutes").max(300, "The time limit must be 1 to 300 minutes").nullish(),
  maxAttempts: z.number().int().min(1, "Attempts must be 1 to 20").max(20, "Attempts must be 1 to 20").nullish(),
  shuffle: z.boolean().optional(),
  questions: z.array(questionSchema).min(1, "Add at least one question").max(100),
});

export type QuizInput = z.infer<typeof quizSchema>;

export const toQuestionRows = (questions: QuizInput["questions"]) =>
  questions.map((question, position) => ({
    ...question,
    explanation: question.explanation || null,
    position,
  }));

/** Answers are option positions, keyed by question id. */
export const answersSchema = z.record(z.string(), z.array(z.number().int()));

const asNumbers = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is number => typeof item === "number") : [];

export const asOptions = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

/** A question counts only when exactly the correct options are chosen. */
export function gradeQuiz(
  questions: { id: string; points: number; correctAnswer: unknown }[],
  answers: Record<string, number[]>,
  passScore: number
) {
  let earned = 0;
  let total = 0;
  let correctCount = 0;

  for (const question of questions) {
    const correct = new Set(asNumbers(question.correctAnswer));
    const chosen = new Set(answers[question.id] || []);
    total += question.points;
    if (correct.size > 0 && correct.size === chosen.size && Array.from(correct).every((i) => chosen.has(i))) {
      earned += question.points;
      correctCount += 1;
    }
  }

  const percent = total ? (earned / total) * 100 : 0;
  // Rounded down so a near miss never shows as the pass mark
  return { score: Math.floor(percent), passed: total > 0 && percent >= passScore, correctCount };
}

export const DEFAULT_PASS_SCORE = 70;
