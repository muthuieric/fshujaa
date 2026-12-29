"use client";
import { useT } from "@/lib/i18n/client";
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
    <div className="border rounded-lg p-4 space-y-3">
      <h3 className="font-semibold">{t("AI Course Tutor")}</h3>
      <textarea className="w-full border rounded p-2 text-sm" rows={3} maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t("Ask about this course...")} />
      <button onClick={ask} disabled={loading} className="bg-shujaa text-white px-3 py-2 rounded text-sm disabled:opacity-50">{t(loading ? "Thinking..." : "Ask")}</button>
      {answer && <div className="text-sm whitespace-pre-wrap bg-[#FFF8EB] p-3 rounded">{answer}</div>}
    </div>
  );
}
