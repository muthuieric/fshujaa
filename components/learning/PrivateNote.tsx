"use client";

import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

const PrivateNote = ({ sectionId, initial }: { sectionId: string; initial: string }) => {
  const t = useT();
  const [body, setBody] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const { isBusy, run } = useAction();

  const save = async () => {
    if (await run(() => axios.put("/api/notes", { sectionId, body }))) setSaved(body);
  };

  return (
    <section className="border rounded-lg p-4 space-y-3">
      <h2 className="text-lg font-semibold">{t("My notes")}</h2>
      <textarea rows={4} maxLength={10_000} value={body} onChange={(e) => setBody(e.target.value)} aria-label={t("My notes")} placeholder={t("Only you can see this.")} className="w-full border rounded-md px-3 py-2 text-sm" />
      <div className="flex items-center gap-3">
        <Button type="button" size="sm" variant="outline" disabled={isBusy || body === saved} onClick={save}>{t("Save note")}</Button>
        <p role="status" className="text-sm text-muted-foreground">{body === saved ? body && t("Saved") : t("Not saved yet")}</p>
      </div>
    </section>
  );
};

export default PrivateNote;
