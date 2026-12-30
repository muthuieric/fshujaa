"use client";

import axios from "axios";
import { Loader2, Plus, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_PASS_SCORE, quizSchema, type QuizInput } from "@/lib/quiz";
import { errorMessage } from "@/lib/errorMessage";

type Question = QuizInput["questions"][number];

const newQuestion = (): Question => ({ prompt: "", type: "MCQ", options: ["", ""], correctAnswer: [], explanation: "" });

const emptyQuiz: QuizInput = {
  title: "",
  description: "",
  passScore: DEFAULT_PASS_SCORE,
  isPublished: false,
  questions: [newQuestion()],
};

const textarea = "w-full border rounded-md px-3 py-2 text-sm";

const QuizEditor = ({ courseId, quizId, initial }: { courseId: string; quizId?: string; initial?: QuizInput }) => {
  const router = useRouter();
  const [quiz, setQuiz] = useState<QuizInput>(initial || emptyQuiz);
  const [isSaving, setIsSaving] = useState(false);
  const listPath = `/instructor/courses/${courseId}/quizzes`;

  const setQuestion = (index: number, change: Partial<Question>) =>
    setQuiz((current) => ({
      ...current,
      questions: current.questions.map((question, i) => (i === index ? { ...question, ...change } : question)),
    }));

  const toggleCorrect = (index: number, option: number) => {
    const { type, correctAnswer } = quiz.questions[index];
    if (type === "MCQ") return setQuestion(index, { correctAnswer: [option] });
    setQuestion(index, {
      correctAnswer: correctAnswer.includes(option)
        ? correctAnswer.filter((i) => i !== option)
        : [...correctAnswer, option],
    });
  };

  const removeOption = (index: number, option: number) => {
    const { options, correctAnswer } = quiz.questions[index];
    setQuestion(index, {
      options: options.filter((_, i) => i !== option),
      correctAnswer: correctAnswer.filter((i) => i !== option).map((i) => (i > option ? i - 1 : i)),
    });
  };

  const onSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = quizSchema.safeParse(quiz);
    if (!parsed.success) {
      const { path, message } = parsed.error.issues[0];
      toast.error(path[0] === "questions" && path.length > 1 ? `Question ${Number(path[1]) + 1}: ${message}` : message);
      return;
    }
    try {
      setIsSaving(true);
      if (quizId) await axios.put(`/api/quizzes/${quizId}`, parsed.data);
      else await axios.post("/api/quizzes", { ...parsed.data, courseId });
      toast.success("Quiz saved");
      router.push(listPath);
      router.refresh();
    } catch (err) {
      console.log("Failed to save quiz", err);
      toast.error(errorMessage(err));
      setIsSaving(false);
    }
  };

  const onDelete = async () => {
    try {
      await axios.delete(`/api/quizzes/${quizId}`);
      toast.success("Quiz deleted");
      router.push(listPath);
      router.refresh();
    } catch (err) {
      console.log("Failed to delete quiz", err);
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={onSave} className="space-y-6">
      <label className="block space-y-2 text-sm font-medium">
        <span>Title</span>
        <Input value={quiz.title} onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} placeholder="Ex: Final quiz" />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>Instructions (optional)</span>
        <textarea
          rows={2}
          className={textarea}
          value={quiz.description}
          onChange={(e) => setQuiz({ ...quiz, description: e.target.value })}
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>Pass mark (%)</span>
        <Input
          type="number"
          min={1}
          max={100}
          className="w-28"
          value={quiz.passScore || ""}
          onChange={(e) => setQuiz({ ...quiz, passScore: Number(e.target.value) })}
        />
      </label>

      <div className="flex flex-wrap gap-5">
        <label className="block space-y-2 text-sm font-medium">
          <span>Time limit in minutes (optional)</span>
          <Input type="number" min={1} max={300} className="w-28" value={quiz.timeLimit ?? ""} onChange={(e) => setQuiz({ ...quiz, timeLimit: e.target.value ? Number(e.target.value) : null })} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Attempts allowed (optional)</span>
          <Input type="number" min={1} max={20} className="w-28" value={quiz.maxAttempts ?? ""} onChange={(e) => setQuiz({ ...quiz, maxAttempts: e.target.value ? Number(e.target.value) : null })} />
        </label>
      </div>
      {quiz.maxAttempts && (
        <p className="text-sm text-muted-foreground">Students who use every attempt without passing can&apos;t earn the certificate. Raise this number to give everyone another go.</p>
      )}
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch aria-label="Shuffle" checked={!!quiz.shuffle} onCheckedChange={(shuffle) => setQuiz({ ...quiz, shuffle })} /> Mix up the order of questions and answers
      </label>

      {quiz.questions.map((question, index) => (
        <fieldset key={index} className="border rounded-md p-4 space-y-4">
          <legend className="px-1 font-semibold">Question {index + 1}</legend>
          <textarea
            rows={2}
            aria-label={`Question ${index + 1} text`}
            placeholder="Ask your question"
            className={textarea}
            value={question.prompt}
            onChange={(e) => setQuestion(index, { prompt: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm">
            <Switch
              checked={question.type === "MULTI_SELECT"}
              onCheckedChange={(isMulti) =>
                setQuestion(index, {
                  type: isMulti ? "MULTI_SELECT" : "MCQ",
                  correctAnswer: isMulti ? question.correctAnswer : question.correctAnswer.slice(0, 1),
                })
              }
            />
            More than one correct answer
          </label>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Tick the correct {question.type === "MCQ" ? "answer" : "answers"}</p>
            {question.options.map((option, optionIndex) => (
              <div key={optionIndex} className="flex items-center gap-3">
                <input
                  type={question.type === "MCQ" ? "radio" : "checkbox"}
                  name={`correct-${index}`}
                  aria-label={`Option ${optionIndex + 1} is correct`}
                  checked={question.correctAnswer.includes(optionIndex)}
                  onChange={() => toggleCorrect(index, optionIndex)}
                  className="h-4 w-4 shrink-0 accent-shujaa"
                />
                <Input
                  aria-label={`Question ${index + 1} option ${optionIndex + 1}`}
                  placeholder={`Option ${optionIndex + 1}`}
                  value={option}
                  onChange={(e) =>
                    setQuestion(index, { options: question.options.map((o, i) => (i === optionIndex ? e.target.value : o)) })
                  }
                />
                {question.options.length > 2 && (
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove option ${optionIndex + 1}`} onClick={() => removeOption(index, optionIndex)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            {question.options.length < 8 && (
              <Button type="button" variant="outline" size="sm" onClick={() => setQuestion(index, { options: [...question.options, ""] })}>
                <Plus className="h-4 w-4 mr-1" /> Add option
              </Button>
            )}
            {quiz.questions.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setQuiz({ ...quiz, questions: quiz.questions.filter((_, i) => i !== index) })}
              >
                <Trash className="h-4 w-4 mr-1" /> Remove question
              </Button>
            )}
          </div>
        </fieldset>
      ))}

      <Button type="button" variant="outline" onClick={() => setQuiz({ ...quiz, questions: [...quiz.questions, newQuestion()] })}>
        <Plus className="h-4 w-4 mr-1" /> Add question
      </Button>

      <label className="flex items-center gap-3 border rounded-md p-4 text-sm">
        <Switch checked={quiz.isPublished} onCheckedChange={(isPublished) => setQuiz({ ...quiz, isPublished })} />
        <span>
          <span className="block font-medium">Published</span>
          Students can take it, and must pass it to earn the certificate
        </span>
      </label>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save quiz"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push(listPath)}>Cancel</Button>
        {quizId && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="destructive" className="ml-auto">Delete quiz</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this quiz?</AlertDialogTitle>
                <AlertDialogDescription>
                  This also deletes every student&apos;s results for it, and can&apos;t be undone. Unpublish it instead to keep them.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive" onClick={onDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </form>
  );
};

export default QuizEditor;
