"use client";

import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

const ContactForm = ({ initial }: { initial: { name: string; email: string } }) => {
  const t = useT();
  const [values, setValues] = useState({ ...initial, phone: "", message: "", website: "" });
  const [isSent, setIsSent] = useState(false);
  const { isBusy, run } = useAction();
  const set = (change: Partial<typeof values>) => setValues((current) => ({ ...current, ...change }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await run(() => axios.post("/api/contact", values))) setIsSent(true);
  };

  if (isSent) return <p role="status" className="border rounded-lg p-5 bg-green-50 font-medium">{t("Thank you. We got your message and will reply by email.")}</p>;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Name")}</span>
        <Input required maxLength={120} autoComplete="name" value={values.name} onChange={(e) => set({ name: e.target.value })} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Email")}</span>
        <Input required type="email" maxLength={200} autoComplete="email" value={values.email} onChange={(e) => set({ email: e.target.value })} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Phone number (optional)")}</span>
        <Input type="tel" maxLength={30} autoComplete="tel" value={values.phone} onChange={(e) => set({ phone: e.target.value })} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Message")}</span>
        <textarea required rows={6} maxLength={5000} value={values.message} onChange={(e) => set({ message: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
      </label>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>Website<input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set({ website: e.target.value })} /></label>
      </div>
      <Button type="submit" disabled={isBusy}>{t("Send message")}</Button>
    </form>
  );
};

export default ContactForm;
