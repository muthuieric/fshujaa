"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/errorMessage";

interface ReviewActionsProps {
  url: string;
  approveLabel?: string;
  rejectLabel?: string;
  showApprove?: boolean;
  showReject?: boolean;
}

const ReviewActions = ({ url, approveLabel = "Approve", rejectLabel = "Decline", showApprove = true, showReject = true }: ReviewActionsProps) => {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const send = async (status: "APPROVED" | "REJECTED") => {
    try {
      setIsSaving(true);
      await axios.patch(url, { status, note });
      toast.success("Saved");
      setIsRejecting(false);
      setNote("");
      router.refresh();
    } catch (err) {
      console.log("Failed to save review", err);
      toast.error(errorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  if (isRejecting) {
    return (
      <div className="w-full space-y-2">
        <textarea
          aria-label="Reason"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Explain why. They will see this."
          className="w-full border rounded-md px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <Button size="sm" variant="destructive" disabled={isSaving || !note.trim()} onClick={() => send("REJECTED")}>
            {rejectLabel}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsRejecting(false)}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      {showApprove && (
        <Button size="sm" disabled={isSaving} onClick={() => send("APPROVED")}>{approveLabel}</Button>
      )}
      {showReject && <Button size="sm" variant="outline" disabled={isSaving} onClick={() => setIsRejecting(true)}>{rejectLabel}</Button>}
    </div>
  );
};

export default ReviewActions;
