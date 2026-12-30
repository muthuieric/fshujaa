"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/errorMessage";

const GradeForm = (props: { submissionId: string; points: number; passScore: number; grade: number | null; feedback: string }) => {
  const router = useRouter();
  const [grade, setGrade] = useState(props.grade?.toString() ?? "");
  const [feedback, setFeedback] = useState(props.feedback);
  const [isSaving, setIsSaving] = useState(false);

  const needed = Math.ceil((props.passScore * props.points) / 100);
  const isBelow = grade !== "" && Number(grade) * 100 < props.passScore * props.points;

  const send = async (status: "GRADED" | "RETURNED") => {
    try {
      setIsSaving(true);
      const { data } = await axios.patch(`/api/submissions/${props.submissionId}`, {
        status,
        feedback,
        ...(status === "GRADED" ? { grade: Number(grade) } : {}),
      });
      toast.success(data.status === "GRADED" ? "Grade saved" : "Sent back to the student");
      router.refresh();
    } catch (err) {
      console.log("Failed to grade", err);
      toast.error(errorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-3 border-t pt-3">
      <textarea aria-label="Feedback" placeholder="Feedback for the student" rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" />
      <div className="flex flex-wrap items-center gap-3">
        <Input aria-label="Grade" type="number" min={0} max={props.points} className="w-24" value={grade} onChange={(e) => setGrade(e.target.value)} />
        <span className="text-sm">out of {props.points}</span>
        <Button size="sm" disabled={isSaving || grade === "" || (isBelow && !feedback.trim())} onClick={() => send("GRADED")}>Save grade</Button>
        <Button size="sm" variant="outline" disabled={isSaving || !feedback.trim()} onClick={() => send("RETURNED")}>Ask for changes</Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {isBelow ? "Below the pass mark. Write what to improve, and the student can hand it in again." : `${needed} or more passes. Graded work can't be handed in again.`}
      </p>
    </div>
  );
};

export default GradeForm;
