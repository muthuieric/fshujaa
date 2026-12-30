"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/errorMessage";
import { useT } from "@/lib/i18n/client";

/** Runs a request, blocks double clicks, and shows what went wrong. Returns true if it worked. */
export function useAction() {
  const t = useT();
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    try {
      setIsBusy(true);
      await action();
      return true;
    } catch (err) {
      console.log("Request failed", err);
      toast.error(t(errorMessage(err)));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  return { isBusy, run };
}
