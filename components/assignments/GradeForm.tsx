"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const GradeForm = (props: { submissionId: string; points: number; grade: number | null; feedback: string }) => {
  const router = useRouter();
  const [grade, setGrade] = useState(props.grade?.toString() ?? "");
  const [feedback, setFeedback] = useState(props.feedback);
  const [isSaving, setIsSaving] = useState(false);

  const send = async (status: "GRADED" | "RETURNED") => {
    try {
      setIsSaving(true);
      await axios.patch(`/api/submissions/${props.submissionId}`, {
        status,
        feedback,
        ...(status === "GRADED" ? { grade: Number(grade) } : {}),
      });
      toast.success(status === "GRADED" ? "Grade saved" : "Sent back to the student");
      router.refresh();
    } catch (err) {
      console.log("Failed to grade", err);
      toast.error(axios.isAxiosError(err) && err.response?.status === 400 ? String(err.response.data) : "Something went wrong!");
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
        <Button size="sm" disabled={isSaving || grade === ""} onClick={() => send("GRADED")}>Save grade</Button>
        <Button size="sm" variant="outline" disabled={isSaving || !feedback.trim()} onClick={() => send("RETURNED")}>Ask for changes</Button>
      </div>
    </div>
  );
};

export default GradeForm;
