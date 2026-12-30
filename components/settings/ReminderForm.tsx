"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/lib/i18n/client";
import { errorMessage } from "@/lib/errorMessage";

const ReminderForm = (initial: { email: boolean; events: boolean; sms: boolean; phone: string }) => {
  const t = useT();
  const [values, setValues] = useState(initial);
  const [isSaving, setIsSaving] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsSaving(true);
      const res = await axios.put("/api/reminder-settings", values);
      setValues({ ...values, phone: res.data.phone || "" });
      toast.success(t("Saved"));
    } catch (err) {
      console.log("Failed to save reminders", err);
      toast.error(t(errorMessage(err)));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="flex items-center justify-between gap-3 border rounded-md p-4 text-sm font-medium">
        {t("Email reminders")}
        <Switch checked={values.email} onCheckedChange={(email) => setValues({ ...values, email })} />
      </label>
      <label className="flex items-center justify-between gap-3 border rounded-md p-4 text-sm font-medium">
        {t("Emails about grades, live classes and announcements")}
        <Switch checked={values.events} onCheckedChange={(events) => setValues({ ...values, events })} />
      </label>
      <div className="border rounded-md p-4 space-y-4">
        <label className="flex items-center justify-between gap-3 text-sm font-medium">
          {t("SMS reminders")}
          <Switch checked={values.sms} onCheckedChange={(sms) => setValues({ ...values, sms })} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>{t("Phone number")}</span>
          <Input type="tel" autoComplete="tel" placeholder="0712 345 678" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} />
        </label>
      </div>
      <Button type="submit" disabled={isSaving}>{t("Save")}</Button>
    </form>
  );
};

export default ReminderForm;
