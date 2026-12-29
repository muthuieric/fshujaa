"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";

const ApplicationForm = (initial: { name: string; bio: string }) => {
  const t = useT();
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [bio, setBio] = useState(initial.bio);
  const [isSending, setIsSending] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsSending(true);
      await axios.post("/api/instructor-application", { name, bio });
      router.refresh();
    } catch (err) {
      console.log("Failed to send application", err);
      toast.error(axios.isAxiosError(err) && err.response?.status === 400 ? t(String(err.response.data)) : t("Something went wrong!"));
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Full name")}</span>
        <Input required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("What would you teach, and what experience do you have?")}</span>
        <textarea required rows={6} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full border rounded-md px-3 py-2 text-sm" />
      </label>
      <Button type="submit" disabled={isSending}>{t("Send application")}</Button>
    </form>
  );
};

export default ApplicationForm;
