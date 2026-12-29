"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/errorMessage";

const AnnouncementForm = ({ courseId, studentCount }: { courseId: string; studentCount: number }) => {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsSending(true);
      const res = await axios.post("/api/announcements", { courseId, title, body });
      toast.success(`Sent to students: ${res.data.sentTo}`);
      setTitle("");
      setBody("");
      router.refresh();
    } catch (err) {
      console.log("Failed to send announcement", err);
      toast.error(errorMessage(err));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4 border rounded-lg p-4">
      <label className="block space-y-2 text-sm font-medium">
        <span>Title</span>
        <Input required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>Message</span>
        <textarea required rows={4} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSending}>Send announcement</Button>
        <p className="text-sm text-muted-foreground">Enrolled students who will be notified: {studentCount}</p>
      </div>
    </form>
  );
};

export default AnnouncementForm;
