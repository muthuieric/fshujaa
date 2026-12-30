"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/lib/useAction";

const empty = { title: "", startsAt: "", durationMinutes: 60, joinUrl: "" };

export const LiveClassForm = ({ courseId }: { courseId: string }) => {
  const router = useRouter();
  const [values, setValues] = useState(empty);
  const { isBusy, run } = useAction();
  const set = (change: Partial<typeof empty>) => setValues((current) => ({ ...current, ...change }));

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => {
      // The time typed is Kenyan time, whatever the computer is set to
      const { data } = await axios.post("/api/live-classes", { ...values, courseId, startsAt: `${values.startsAt}:00+03:00` });
      toast.success(`Students notified: ${data.sentTo}`);
      setValues(empty);
      router.refresh();
    });
  };

  return (
    <form onSubmit={onSubmit} className="border rounded-lg p-5 space-y-4">
      <label className="block space-y-2 text-sm font-medium">
        <span>Title</span>
        <Input required maxLength={150} placeholder="Questions about week 2" value={values.title} onChange={(e) => set({ title: e.target.value })} />
      </label>
      <div className="flex flex-wrap gap-5">
        <label className="block space-y-2 text-sm font-medium">
          <span>Starts (Kenyan time)</span>
          <Input required type="datetime-local" value={values.startsAt} onChange={(e) => set({ startsAt: e.target.value })} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Minutes</span>
          <Input required type="number" min={15} max={480} className="w-28" value={values.durationMinutes || ""} onChange={(e) => set({ durationMinutes: Number(e.target.value) })} />
        </label>
      </div>
      <label className="block space-y-2 text-sm font-medium">
        <span>Google Meet or Zoom link</span>
        <Input required type="url" placeholder="https://meet.google.com/..." value={values.joinUrl} onChange={(e) => set({ joinUrl: e.target.value })} />
      </label>
      <Button type="submit" disabled={isBusy}>Schedule and notify students</Button>
    </form>
  );
};

export const CancelLiveClass = ({ classId, isOver }: { classId: string; isOver: boolean }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();
  const onClick = async () => {
    const question = isOver ? "Remove this class from the list?" : "Cancel this class? Students will be notified.";
    if (window.confirm(question) && (await run(() => axios.delete(`/api/live-classes/${classId}`)))) router.refresh();
  };
  return <Button variant="outline" size="sm" disabled={isBusy} onClick={onClick}>{isOver ? "Remove" : "Cancel class"}</Button>;
};
