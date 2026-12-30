"use client";

import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";

const UnsubscribeButton = ({ token, isEvents }: { token: string; isEvents: boolean }) => {
  const t = useT();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");

  const stop = async () => {
    setStatus("sending");
    try {
      await axios.post(`/api/reminders/unsubscribe?token=${encodeURIComponent(token)}${isEvents ? "&kind=events" : ""}`);
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "done") return <p role="status" className="font-medium text-green-700">{t("Done. Reminders are off.")}</p>;
  return (
    <>
      <Button onClick={stop} disabled={status === "sending" || !token}>{t("Stop reminders")}</Button>
      {status === "failed" && <p role="alert">{t("Something went wrong!")}</p>}
    </>
  );
};

export default UnsubscribeButton;
