"use client";

import { useT } from "@/lib/i18n/client";
import axios from "axios";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/errorMessage";

interface QuizPlayerProps {
  quizId: string;
  questions: { id: string; prompt: string; isMulti: boolean; options: string[] }[];
}

type Result = { score: number; passed: boolean; correctCount: number; total: number; certificateNo: string | null };

const QuizPlayer = ({ quizId, questions }: QuizPlayerProps) => {
  const t = useT();
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const answeredCount = questions.filter((question) => answers[question.id]?.length).length;

  const choose = (questionId: string, option: number, isMulti: boolean) =>
    setAnswers((current) => {
      const chosen = current[questionId] || [];
      if (!isMulti) return { ...current, [questionId]: [option] };
      return {
        ...current,
        [questionId]: chosen.includes(option) ? chosen.filter((i) => i !== option) : [...chosen, option],
      };
    });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsLoading(true);
      const res = await axios.post(`/api/quizzes/${quizId}/attempts`, { answers });
      setResult(res.data);
      window.scrollTo({ top: 0 });
      router.refresh();
    } catch (err) {
      console.log("Failed to submit quiz", err);
      toast.error(t(errorMessage(err)));
    } finally {
      setIsLoading(false);
    }
  };

  if (result) {
    return (
      <div role="status" className={`border rounded-lg p-6 space-y-4 ${result.passed ? "bg-green-50" : "bg-[#FFF8EB]"}`}>
        <p className="text-2xl font-bold">{t(result.passed ? "You passed!" : "Not quite yet")}</p>
        <p>
          {t("You scored {score}%, with {correct} of {total} correct.", { score: result.score, correct: result.correctCount, total: result.total })}
          {!result.passed && ` ${t("Review the lessons and try again.")}`}
        </p>
        <div className="flex flex-wrap gap-3">
          {result.certificateNo && (
            <Link href={`/certificates/verify/${result.certificateNo}`}>
              <Button>{t("View your certificate")}</Button>
            </Link>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setAnswers({});
              setResult(null);
            }}
          >
            {t("Retake quiz")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {questions.map((question, index) => (
        <fieldset key={question.id} className="border rounded-lg p-4">
          <legend className="px-1 text-sm text-muted-foreground">{t("Question {number}", { number: index + 1 })}</legend>
          <p className="font-medium whitespace-pre-wrap">{question.prompt}</p>
          {question.isMulti && <p className="text-sm text-muted-foreground">{t("Choose all that apply")}</p>}
          <div className="mt-3 space-y-2">
            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                className="flex items-center gap-3 border rounded-md p-3 cursor-pointer hover:bg-[#FFF8EB] has-[:checked]:border-shujaa has-[:checked]:bg-[#FFF8EB]"
              >
                <input
                  type={question.isMulti ? "checkbox" : "radio"}
                  name={question.id}
                  checked={!!answers[question.id]?.includes(optionIndex)}
                  onChange={() => choose(question.id, optionIndex, question.isMulti)}
                  className="h-4 w-4 shrink-0 accent-shujaa"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={isLoading || answeredCount < questions.length}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("Submit answers")}
        </Button>
        <p className="text-sm text-muted-foreground">
          {t("{count} of {total} answered", { count: answeredCount, total: questions.length })}
        </p>
      </div>
    </form>
  );
};

export default QuizPlayer;
