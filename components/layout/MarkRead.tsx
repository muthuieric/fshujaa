"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

/** Marks the notifications on this page as read. They stay highlighted until the next visit. */
export const MarkRead = ({ ids }: { ids: string[] }) => {
  const list = ids.join(",");
  useEffect(() => {
    if (list) axios.patch("/api/notifications", { ids: list.split(",") }).catch((err) => console.log("Failed to mark as read", err));
  }, [list]);
  return null;
};

export const MarkAllRead = () => {
  const t = useT();
  const router = useRouter();
  const { isBusy, run } = useAction();
  const onClick = async () => {
    if (await run(() => axios.patch("/api/notifications", {}))) router.refresh();
  };
  return <Button variant="outline" disabled={isBusy} onClick={onClick}>{t("Mark all as read")}</Button>;
};
