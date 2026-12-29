"use client";
import { useT } from "@/lib/i18n/client";
import { useEffect, useState } from "react";
import axios from "axios";
import ReportButton from "@/components/discussions/ReportButton";

export default function CourseReviews({ courseId, canReview }: { courseId: string; canReview: boolean }) {
  const t = useT();
  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = async () => {
    const res = await axios.get(`/api/reviews?courseId=${courseId}`);
    setReviews(res.data || []);
  };
  useEffect(() => { load(); }, [courseId]);

  const submit = async () => {
    await axios.post("/api/reviews", { courseId, rating, comment });
    setComment("");
    await load();
  };

  return (
    <div className="space-y-3 border rounded-lg p-4">
      <h3 className="font-semibold">{t("Reviews & Ratings")}</h3>
      {canReview && (
        <div className="space-y-2">
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="border rounded p-2 text-sm">
            {[5,4,3,2,1].map(n => <option key={n} value={n}>{t("{count} stars", { count: n })}</option>)}
          </select>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="w-full border rounded p-2 text-sm" rows={3} placeholder={t("Share your feedback")} />
          <button onClick={submit} className="bg-shujaa text-white px-3 py-2 rounded text-sm">{t("Submit review")}</button>
        </div>
      )}
      <div className="space-y-2">
        {reviews.length === 0 && <p className="text-sm text-muted-foreground">{t("No reviews yet.")}</p>}
        {reviews.map((r) => (
          <div key={r.id} className="border rounded p-2 text-sm">
            <div className="font-medium">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</div>
            {r.comment && <p className="mt-1 whitespace-pre-wrap">{r.comment}</p>}
            {r.comment && canReview && <ReportButton target={{ reviewId: r.id }} />}
          </div>
        ))}
      </div>
    </div>
  );
}
