"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import CoursePicker from "@/components/custom/CoursePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/lib/useAction";

const GroupForm = ({ courses }: { courses: { id: string; title: string }[] }) => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [courseIds, setCourseIds] = useState<string[]>([]);
  const { isBusy, run } = useAction();

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => {
      const { data } = await axios.post("/api/groups", { name, courseIds });
      router.push(`/instructor/groups/${data.id}`);
      router.refresh();
    });
  };

  return (
    <form onSubmit={onSubmit} className="border rounded-lg p-5 space-y-4 max-w-2xl">
      <h2 className="text-lg font-semibold">New group</h2>
      <label className="block space-y-2 text-sm font-medium">
        <span>Name</span>
        <Input required maxLength={100} placeholder="Kibera Youth Centre, Saturday class" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <CoursePicker courses={courses} value={courseIds} onChange={setCourseIds} />
      <p className="text-sm text-muted-foreground">
        You&apos;ll see members&apos; progress in these courses only. Students agree to that when they join, so the list can&apos;t change later.
      </p>
      <Button type="submit" disabled={isBusy || courseIds.length === 0}>Create group</Button>
    </form>
  );
};

export default GroupForm;
