"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";
import { writeLessons } from "@/lib/offline";

const DeleteAccount = () => {
  const t = useT();
  const [confirm, setConfirm] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsDeleting(true);
      await axios.delete("/api/account", { data: { confirm } });
      writeLessons([]);
      window.location.assign("/");
    } catch (err) {
      console.log("Failed to delete account", err);
      toast.error(axios.isAxiosError(err) && err.response?.status === 400 ? t(String(err.response.data)) : t("Something went wrong!"));
      setIsDeleting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Type DELETE to confirm")}</span>
        <Input autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </label>
      <Button type="submit" variant="destructive" disabled={isDeleting || confirm !== "DELETE"}>{t("Delete my account")}</Button>
    </form>
  );
};

export default DeleteAccount;
