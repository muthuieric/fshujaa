"use client";

import type { StaffRole } from "@prisma/client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleDescriptions, roleNames } from "@/lib/permissions";
import { useAction } from "@/lib/useAction";

const RoleSelect = ({ value, onChange, disabled }: { value: StaffRole; onChange: (role: StaffRole) => void; disabled?: boolean }) => (
  <select aria-label="Role" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as StaffRole)} className="border rounded-md px-3 h-10 text-sm bg-white">
    {(Object.keys(roleDescriptions) as StaffRole[]).map((role) => <option key={role} value={role}>{roleNames[role]}</option>)}
  </select>
);

export const AddStaff = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("MODERATOR");
  const { isBusy, run } = useAction();

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await run(() => axios.post("/api/admin/team", { email, role }))) {
      setEmail("");
      router.refresh();
    }
  };
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 border rounded-lg p-4">
      <label className="space-y-1 text-sm font-medium grow max-w-sm">
        <span>Email they sign in with</span>
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <RoleSelect value={role} onChange={setRole} />
      <Button type="submit" disabled={isBusy}>Add to team</Button>
    </form>
  );
};

export const StaffActions = ({ userId, role }: { userId: string; role: StaffRole }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();
  const change = async (action: () => Promise<unknown>) => {
    if (await run(action)) router.refresh();
  };
  return (
    <div className="flex gap-3">
      <RoleSelect value={role} disabled={isBusy} onChange={(next) => change(() => axios.patch(`/api/admin/team/${userId}`, { role: next }))} />
      <Button
        variant="outline"
        disabled={isBusy}
        onClick={() => window.confirm("Remove this person from the team?") && change(() => axios.delete(`/api/admin/team/${userId}`))}
      >
        Remove
      </Button>
    </div>
  );
};
