"use client";
import { useT } from "@/lib/i18n/client";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import axios from "axios";

export default function AITutor({ courseId }: { courseId: string }) {
  const t = useT();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!question.trim()) return;
    try {
      setLoading(true);
      const res = await axios.post("/api/ai/tutor", { courseId, question });
      setAnswer(res.data?.text || "No response");
    } catch (err) {
      const isLimit = axios.isAxiosError(err) && err.response?.status === 429;
      setAnswer(t(isLimit ? "You've reached today's AI limit. Try again tomorrow." : "Could not get a response. Try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border rounded-md p-4 space-y-3">
      <h3 className="text-lg font-bold">{t("AI Course Tutor")}</h3>
      <textarea className="field w-full" rows={3} maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t("Ask about this course...")} />
      <Button size="sm" onClick={ask} disabled={loading}>{t(loading ? "Thinking..." : "Ask")}</Button>
      {answer && <div className="text-sm whitespace-pre-wrap bg-wall p-3 rounded-md">{answer}</div>}
    </div>
  );
}
