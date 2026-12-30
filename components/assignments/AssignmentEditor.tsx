"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/errorMessage";

export interface AssignmentValues {
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD, or empty
  points: number;
  passScore: number; // Percent of the points
  isPublished: boolean;
}

const empty: AssignmentValues = { title: "", description: "", dueDate: "", points: 100, passScore: 50, isPublished: false };

const AssignmentEditor = ({ courseId, assignmentId, initial = empty }: { courseId: string; assignmentId?: string; initial?: AssignmentValues }) => {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [isSaving, setIsSaving] = useState(false);
  const listPath = `/instructor/courses/${courseId}/assignments`;
  const set = (change: Partial<AssignmentValues>) => setValues((current) => ({ ...current, ...change }));

  const run = async (action: () => Promise<unknown>, message: string) => {
    try {
      setIsSaving(true);
      await action();
      toast.success(message);
      router.push(listPath);
      router.refresh();
    } catch (err) {
      console.log("Failed to save assignment", err);
      toast.error(errorMessage(err));
      setIsSaving(false);
    }
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const { dueDate, ...rest } = values;
    // Due at the end of that day in Kenya
    const body = { ...rest, dueAt: dueDate ? `${dueDate}T23:59:59+03:00` : null };
    run(
      () => (assignmentId ? axios.put(`/api/assignments/${assignmentId}`, body) : axios.post("/api/assignments", { ...body, courseId })),
      "Assignment saved"
    );
  };

  const onDelete = () => {
    if (window.confirm("Delete this assignment and all the work students handed in? This can't be undone.")) {
      run(() => axios.delete(`/api/assignments/${assignmentId}`), "Assignment deleted");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block space-y-2 text-sm font-medium">
        <span>Title</span>
        <Input required value={values.title} onChange={(e) => set({ title: e.target.value })} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>Instructions</span>
        <textarea required rows={6} value={values.description} onChange={(e) => set({ description: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
      </label>
      <div className="flex flex-wrap gap-5">
        <label className="block space-y-2 text-sm font-medium">
          <span>Due date (optional)</span>
          <Input type="date" value={values.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Points</span>
          <Input type="number" min={1} max={1000} className="w-28" value={values.points || ""} onChange={(e) => set({ points: Number(e.target.value) })} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Pass mark (%)</span>
          <Input type="number" min={1} max={100} className="w-28" value={values.passScore || ""} onChange={(e) => set({ passScore: Number(e.target.value) })} />
        </label>
      </div>
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch checked={values.isPublished} onCheckedChange={(isPublished) => set({ isPublished })} /> Published
      </label>
      <p className="text-sm text-muted-foreground">Once published, students must pass this to get the course certificate. It waits until you mark their work.</p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSaving}>Save assignment</Button>
        <Button type="button" variant="outline" onClick={() => router.push(listPath)}>Cancel</Button>
        {assignmentId && <Button type="button" variant="destructive" disabled={isSaving} className="ml-auto" onClick={onDelete}>Delete</Button>}
      </div>
    </form>
  );
};

export default AssignmentEditor;
