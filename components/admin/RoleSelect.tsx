"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { roleNames, roles, type Role } from "@/lib/permissions";
import { useAction } from "@/lib/useAction";

const warnings: Record<Role, string> = {
  ADMIN: "Make {name} an admin? They'll be able to do everything on the site, including changing roles.",
  INSTRUCTOR: "Make {name} an instructor? They'll be able to create courses.",
  STUDENT: "Make {name} a student? They'll lose access to teaching and admin pages. Their live courses stay up.",
};

const RoleSelect = ({ userId, name, role }: { userId: string; name: string; role: Role }) => {
  const router = useRouter();
  const { isBusy, run } = useAction();

  const onChange = async (next: Role) => {
    if (!window.confirm(warnings[next].replace("{name}", name))) return;
    if (await run(() => axios.patch(`/api/admin/users/${userId}`, { role: next }))) router.refresh();
  };
  return (
    <select aria-label={`Role for ${name}`} value={role} disabled={isBusy} onChange={(e) => onChange(e.target.value as Role)} className="border rounded-md px-3 h-10 text-sm bg-white">
      {roles.map((item) => <option key={item} value={item}>{roleNames[item]}</option>)}
    </select>
  );
};

export default RoleSelect;
