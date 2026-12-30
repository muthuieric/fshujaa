"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/errorMessage";

const ReportActions = ({ reportId }: { reportId: string }) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const send = async (action: "KEEP" | "REMOVE") => {
    try {
      setIsSaving(true);
      await axios.patch(`/api/admin/reports-queue/${reportId}`, { action });
      toast.success(action === "REMOVE" ? "Post removed" : "Post kept");
      router.refresh();
    } catch (err) {
      console.log("Failed to settle report", err);
      toast.error(errorMessage(err));
      setIsSaving(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Button size="sm" variant="destructive" disabled={isSaving} onClick={() => send("REMOVE")}>Remove post</Button>
      <Button size="sm" variant="outline" disabled={isSaving} onClick={() => send("KEEP")}>Keep it</Button>
    </div>
  );
};

export default ReportActions;
