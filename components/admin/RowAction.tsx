"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/useAction";

interface RowActionProps {
  method: "post" | "patch" | "delete";
  url: string;
  body?: unknown;
  label: string;
  /** Asks this before going ahead. */
  question?: string;
}

/** A button that does one thing to one row, then refreshes the list. */
const RowAction = ({ method, url, body, label, question }: RowActionProps) => {
  const router = useRouter();
  const { isBusy, run } = useAction();
  const onClick = async () => {
    if (question && !window.confirm(question)) return;
    if (await run(() => axios.request({ method, url, data: body }))) router.refresh();
  };
  return <Button size="sm" variant="outline" disabled={isBusy} onClick={onClick}>{label}</Button>;
};

export default RowAction;
