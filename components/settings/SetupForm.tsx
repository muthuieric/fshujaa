"use client";

import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

type Pending = { guardianName: string; guardianContact: string; isDeclined: boolean };

const SetupForm = ({ pending }: { pending: Pending | null }) => {
  const t = useT();
  const [step, setStep] = useState<"age" | "guardian" | "waiting">(pending ? "waiting" : "age");
  const [name, setName] = useState(pending?.guardianName || "");
  const [contact, setContact] = useState(pending?.guardianContact || "");
  const [result, setResult] = useState<{ isSent: boolean; testLink?: string } | null>(null);
  const { isBusy, run } = useAction();

  const confirmAdult = () =>
    run(async () => {
      await axios.post("/api/account-setup", { isAdult: true });
      // A full load, so the menu knows the account is ready
      window.location.assign("/coursescategory");
    });
  const askGuardian = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => {
      const { data } = await axios.post("/api/account-setup", { isAdult: false, guardianName: name, guardianContact: contact });
      setResult(data);
      setStep("waiting");
    });
  };

  if (step === "age") {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-bold">{t("How old are you?")}</h2>
        <div className="flex flex-wrap gap-3">
          <Button disabled={isBusy} onClick={confirmAdult}>{t("I'm 18 or older")}</Button>
          <Button variant="outline" disabled={isBusy} onClick={() => setStep("guardian")}>{t("I'm under 18")}</Button>
        </div>
        <p className="text-sm text-muted-foreground">{t("By continuing as an adult, you accept our terms and privacy page.")}</p>
      </div>
    );
  }

  if (step === "waiting") {
    const isDeclined = pending?.isDeclined && !result;
    return (
      <div role="status" className="border rounded-md p-5 space-y-3">
        <h2 className="text-lg font-bold">{t(isDeclined ? "Your parent or guardian said no" : "Waiting for {name}", { name })}</h2>
        <p>
          {t(
            isDeclined
              ? "Talk to them first. If they change their mind, they can open the same link, or you can ask again."
              : result && !result.isSent
                ? "We couldn't message them automatically. Ask your centre or teacher for the paper form, and an admin will confirm it."
                : "We sent a message to {contact}. You can start learning as soon as they agree.",
            { contact }
          )}
        </p>
        {result?.testLink && <p className="text-sm break-all border-t pt-3">Only shown on your own computer: <a href={result.testLink} className="underline">{result.testLink}</a></p>}
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => window.location.reload()}>{t("Check again")}</Button>
          <Button variant="outline" onClick={() => setStep("guardian")}>{t("Change contact or send again")}</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={askGuardian} className="border rounded-md p-5 space-y-4">
      <p>{t("We'll ask your parent or guardian for permission. Tell them to expect a message from F-Shujaa.")}</p>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Their name")}</span>
        <Input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Their phone number or email")}</span>
        <Input required maxLength={200} value={contact} onChange={(e) => setContact(e.target.value)} />
      </label>
      <Button type="submit" disabled={isBusy}>{t("Ask for permission")}</Button>
    </form>
  );
};

export default SetupForm;
