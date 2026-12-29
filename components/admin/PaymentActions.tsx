"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/useAction";

export const RefundForm = ({ paymentId, summary, warning }: { paymentId: string; summary: string; warning: string }) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const { isBusy, run } = useAction();

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!window.confirm(`Refund ${summary}? This can't be undone.`)) return;
    if (await run(() => axios.post(`/api/admin/payments/${paymentId}`, { reason }))) toast.success("Refund started");
    // Refresh after a failure too: the payment may have changed
    router.refresh();
  };

  if (!isOpen) return <Button size="sm" variant="outline" onClick={() => setIsOpen(true)}>Refund</Button>;
  return (
    <form onSubmit={onSubmit} className="space-y-2 border-t pt-3">
      {warning && <p className="text-sm font-medium text-red-700">{warning}</p>}
      <label className="block space-y-1 text-sm font-medium">
        <span>Why are you refunding this?</span>
        <textarea required rows={2} minLength={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm font-normal" />
      </label>
      <div className="flex gap-2">
        <Button type="submit" size="sm" variant="destructive" disabled={isBusy}>Refund {summary}</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
};

export const CheckRefund = ({ paymentId }: { paymentId: string }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();
  const onClick = () =>
    run(async () => {
      const { data } = await axios.patch(`/api/admin/payments/${paymentId}`);
      toast(data.status === "reversed" ? "The refund is done" : "Paystack is still working on it");
      router.refresh();
    });
  return <Button size="sm" variant="outline" disabled={isBusy} onClick={onClick}>Check with Paystack</Button>;
};
