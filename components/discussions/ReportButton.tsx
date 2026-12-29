"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useT } from "@/lib/i18n/client";
import { errorMessage } from "@/lib/errorMessage";

const ReportButton = ({ target }: { target: { discussionId: string } | { reviewId: string } }) => {
  const t = useT();
  const [status, setStatus] = useState<"idle" | "open" | "sending" | "sent">("idle");
  const [reason, setReason] = useState("");

  const send = async () => {
    try {
      setStatus("sending");
      await axios.post("/api/reports", { ...target, reason });
      setStatus("sent");
    } catch (err) {
      console.log("Failed to report", err);
      toast.error(t(errorMessage(err)));
      setStatus("open");
    }
  };

  if (status === "sent") return <p role="status" className="text-xs text-green-700">{t("Thank you. An admin will look at it.")}</p>;
  if (status === "idle") {
    return <button type="button" onClick={() => setStatus("open")} className="text-xs text-muted-foreground underline">{t("Report")}</button>;
  }
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium space-y-1">
        <span>{t("What's wrong with this?")}</span>
        <textarea autoFocus rows={2} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border rounded p-2 text-sm font-normal" />
      </label>
      <div className="flex gap-3 text-xs">
        <button type="button" onClick={send} disabled={status === "sending" || reason.trim().length < 3} className="font-semibold underline disabled:opacity-50">{t("Send report")}</button>
        <button type="button" onClick={() => setStatus("idle")} className="underline">{t("Cancel")}</button>
      </div>
    </div>
  );
};

export default ReportButton;
