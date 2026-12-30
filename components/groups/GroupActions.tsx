"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { useAction } from "@/lib/useAction";

export const GroupActions = ({ groupId }: { groupId: string }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();

  const onNewCode = async () => {
    if (window.confirm("Make a new code? The old one will stop working. Members stay in the group.") && (await run(() => axios.patch(`/api/groups/${groupId}`)))) router.refresh();
  };
  const onDelete = async () => {
    if (window.confirm("Delete this group? Members keep their courses and progress.") && (await run(() => axios.delete(`/api/groups/${groupId}`)))) {
      router.push("/instructor/groups");
      router.refresh();
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" disabled={isBusy} onClick={onNewCode}>New code</Button>
      <Button variant="destructive" disabled={isBusy} onClick={onDelete}>Delete group</Button>
    </div>
  );
};

/** Removes a member, or lets a student leave. */
export const RemoveMember = ({ groupId, studentId, label, question }: { groupId: string; studentId: string; label: string; question: string }) => {
  const t = useT();
  const router = useRouter();
  const { isBusy, run } = useAction();
  const onClick = async () => {
    if (window.confirm(t(question)) && (await run(() => axios.delete(`/api/groups/${groupId}/members/${studentId}`)))) router.refresh();
  };
  return <button type="button" disabled={isBusy} onClick={onClick} className="text-sm underline disabled:opacity-50">{t(label)}</button>;
};
