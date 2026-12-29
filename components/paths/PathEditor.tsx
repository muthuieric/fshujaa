"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CoursePicker from "@/components/custom/CoursePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/lib/useAction";

interface PathEditorProps {
  pathId?: string;
  courses: { id: string; title: string }[];
  initial?: { title: string; description: string; isPublished: boolean; courseIds: string[] };
}

const PathEditor = ({ pathId, courses, initial = { title: "", description: "", isPublished: false, courseIds: [] } }: PathEditorProps) => {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const { isBusy, run } = useAction();
  const set = (change: Partial<typeof values>) => setValues((current) => ({ ...current, ...change }));

  const finish = () => {
    router.push("/admin/paths");
    router.refresh();
  };
  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await run(() => (pathId ? axios.put(`/api/admin/paths/${pathId}`, values) : axios.post("/api/admin/paths", values)))) finish();
  };
  const onDelete = async () => {
    if (window.confirm("Delete this learning path? Its courses stay.") && (await run(() => axios.delete(`/api/admin/paths/${pathId}`)))) finish();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 max-w-2xl">
      <label className="block space-y-2 text-sm font-medium">
        <span>Title</span>
        <Input required maxLength={150} placeholder="Become a web developer" value={values.title} onChange={(e) => set({ title: e.target.value })} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>What students will be able to do</span>
        <textarea required rows={4} maxLength={2000} value={values.description} onChange={(e) => set({ description: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
      </label>
      <CoursePicker courses={courses} value={values.courseIds} onChange={(courseIds) => set({ courseIds })} isOrdered />
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch checked={values.isPublished} onCheckedChange={(isPublished) => set({ isPublished })} /> Published
      </label>
      <div className="flex gap-3">
        <Button type="submit" disabled={isBusy}>Save path</Button>
        {pathId && <Button type="button" variant="destructive" disabled={isBusy} className="ml-auto" onClick={onDelete}>Delete</Button>}
      </div>
    </form>
  );
};

export default PathEditor;
