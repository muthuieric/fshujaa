"use client";

import { useT } from "@/lib/i18n/client";
import axios from "axios";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/useAction";
import { errorMessage } from "@/lib/errorMessage";

interface QuizPlayerProps {
  quizId: string;
  questions: { id: string; prompt: string; isMulti: boolean; options: { text: string; value: number }[] }[];
  /** For timed quizzes. secondsLeft is null until the student starts. */
  timer: { secondsLeft: number | null; minutes: number; attempt: number } | null;
  /** Null when there's no limit. */
  attemptsLeft: number | null;
}

type Result = { score: number; passed: boolean; correctCount: number; total: number; certificateNo: string | null };

/** Counts down, then hands the quiz in. Uses the clock instead of counting ticks, which slow down in the background. */
const Countdown = ({ seconds, onEnd }: { seconds: number; onEnd: () => void }) => {
  const t = useT();
  const [left, setLeft] = useState(seconds);
  const finish = useRef(onEnd);
  useEffect(() => {
    finish.current = onEnd;
  });
  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const now = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(now);
      if (now === 0) {
        clearInterval(timer);
        finish.current();
      }
    }, 500);
    return () => clearInterval(timer);
    // The first value is the one that counts. A refresh starts a new countdown through the key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <p className={`sticky top-0 z-10 border rounded-lg p-3 font-semibold bg-white tabular-nums ${left <= 60 ? "text-red-700" : ""}`}>
      {t("Time left: {time}", { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` })}
    </p>
  );
};

const QuizPlayer = ({ quizId, questions, timer, attemptsLeft }: QuizPlayerProps) => {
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

  const { isBusy: isStarting, run } = useAction();
  const start = () =>
    run(async () => {
      await axios.post(`/api/quizzes/${quizId}/start`);
      setAnswers({});
      setResult(null);
      router.refresh();
    });

  const send = async () => {
    if (isLoading) return;
    try {
      setIsLoading(true);
      const res = await axios.post(`/api/quizzes/${quizId}/attempts`, { answers });
      setResult(res.data);
      window.scrollTo({ top: 0 });
      router.refresh();
    } catch (err) {
      console.log("Failed to submit quiz", err);
      toast.error(t(errorMessage(err)));
      // The time may be up, or the last attempt used in another tab
      if (timer || attemptsLeft !== null) router.refresh();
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
          {attemptsLeft !== 0 && (
            <Button
              variant="outline"
              disabled={isStarting}
              onClick={() => {
                if (timer) return start();
                setAnswers({});
                setResult(null);
              }}
            >
              {t("Retake quiz")}
            </Button>
          )}
        </div>
      </div>
    );
  }

  // A running attempt was already counted when it started
  const isRunning = !!timer && timer.secondsLeft !== null;
  if (attemptsLeft === 0 && !isRunning) {
    return <p className="border rounded-lg p-5 font-medium">{t("You've used all your attempts")}</p>;
  }
  if (timer && !isRunning) {
    return (
      <div className="border rounded-lg p-6 space-y-4">
        <p>{t("You'll have {count} minutes. The clock keeps going if you close the page, and your answers are handed in when it ends.", { count: timer.minutes })}</p>
        {attemptsLeft !== null && <p className="text-sm">{t("Attempts left: {count}", { count: attemptsLeft })}</p>}
        <Button disabled={isStarting} onClick={start}>{t("Start quiz")}</Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className="space-y-5"
    >
      {timer && timer.secondsLeft !== null && <Countdown key={timer.attempt} seconds={timer.secondsLeft} onEnd={send} />}
      {questions.map((question, index) => (
        <fieldset key={question.id} className="border rounded-lg p-4">
          <legend className="px-1 text-sm text-muted-foreground">{t("Question {number}", { number: index + 1 })}</legend>
          <p className="font-medium whitespace-pre-wrap">{question.prompt}</p>
          {question.isMulti && <p className="text-sm text-muted-foreground">{t("Choose all that apply")}</p>}
          <div className="mt-3 space-y-2">
            {question.options.map(({ text, value }) => (
              <label
                key={value}
                className="flex items-center gap-3 border rounded-md p-3 cursor-pointer hover:bg-[#FFF8EB] has-[:checked]:border-shujaa has-[:checked]:bg-[#FFF8EB]"
              >
                <input
                  type={question.isMulti ? "checkbox" : "radio"}
                  name={question.id}
                  checked={!!answers[question.id]?.includes(value)}
                  onChange={() => choose(question.id, value, question.isMulti)}
                  className="h-4 w-4 shrink-0 accent-shujaa"
                />
                <span>{text}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={isLoading || (!timer && answeredCount < questions.length)}>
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
