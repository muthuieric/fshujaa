"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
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
      const response = axios.isAxiosError(err) ? err.response : undefined;
      const canShow = response && [400, 404].includes(response.status) && typeof response.data === "string" && response.data.length < 200;
      toast.error(t(canShow ? response.data : "Something went wrong!"));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  return { isBusy, run };
}
