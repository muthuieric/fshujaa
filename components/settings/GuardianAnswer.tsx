"use client";

import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Answer = "agreed" | "declined" | null;

const GuardianAnswer = ({ token, initial, labels }: { token: string; initial: Answer; labels: Record<"agree" | "decline" | "agreed" | "declined" | "failed", string> }) => {
  const [answer, setAnswer] = useState(initial);
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");

  const send = async (agrees: boolean) => {
    try {
      setStatus("sending");
      await axios.post("/api/guardian", { token, agrees });
      setAnswer(agrees ? "agreed" : "declined");
      setStatus("idle");
    } catch (err) {
      console.log("Failed to save the answer", err);
      setStatus("failed");
    }
  };

  return (
    <div className="space-y-4">
      {answer && <p role="status" className="border rounded-lg p-4 bg-[#FFF8EB] font-medium">{labels[answer]}</p>}
      {status === "failed" && <p role="alert" className="text-red-700">{labels.failed}</p>}
      <div className="flex flex-wrap gap-3">
        {answer !== "agreed" && <Button className="h-auto whitespace-normal" disabled={status === "sending"} onClick={() => send(true)}>{labels.agree}</Button>}
        {answer !== "declined" && <Button variant="outline" disabled={status === "sending"} onClick={() => send(false)}>{labels.decline}</Button>}
      </div>
    </div>
  );
};

export default GuardianAnswer;
