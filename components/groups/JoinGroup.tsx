"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

const JoinGroup = () => {
  const t = useT();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [group, setGroup] = useState<{ name: string; leader: string | null; courses: string[] } | null>(null);
  const { isBusy, run } = useAction();

  const find = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => setGroup((await axios.post("/api/groups/join", { code, confirm: false })).data));
  };
  const join = async () => {
    if (await run(() => axios.post("/api/groups/join", { code, confirm: true }))) {
      setGroup(null);
      setCode("");
      router.refresh();
    }
  };

  if (group) {
    return (
      <div className="border rounded-lg p-5 space-y-3">
        <h2 className="text-lg font-semibold">{group.name}</h2>
        <p>{t("{leader} leads this group and will see your name and your progress in these courses:", { leader: group.leader || t("Unknown") })}</p>
        <ul className="list-disc pl-5">{group.courses.map((course) => <li key={course}>{course}</li>)}</ul>
        <p className="text-sm text-muted-foreground">{t("You can leave at any time.")}</p>
        <div className="flex gap-3">
          <Button disabled={isBusy} onClick={join}>{t("Agree and join")}</Button>
          <Button variant="outline" onClick={() => setGroup(null)}>{t("Cancel")}</Button>
        </div>
      </div>
    );
  }
  return (
    <form onSubmit={find} className="border rounded-lg p-5 space-y-3">
      <label className="block space-y-2 text-sm font-medium">
        <span>{t("Group code from your teacher or centre")}</span>
        <Input required maxLength={20} autoComplete="off" autoCapitalize="characters" value={code} onChange={(e) => setCode(e.target.value)} />
      </label>
      <Button type="submit" disabled={isBusy}>{t("Find group")}</Button>
    </form>
  );
};

export default JoinGroup;
