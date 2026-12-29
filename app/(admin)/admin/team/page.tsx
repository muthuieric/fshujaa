import type { StaffRole } from "@prisma/client";
import { AddStaff, StaffActions } from "@/components/admin/TeamForms";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { db } from "@/lib/db";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import { roleDescriptions, roleNames } from "@/lib/permissions";
import { requirePage } from "@/lib/roles";
import { getUserNames } from "@/lib/users";

const roles = Object.keys(roleDescriptions) as StaffRole[];
const filters: ListFilter[] = [{ name: "role", label: "Role", options: [["", "All"], ...roles.map((role) => [role, roleNames[role]] as const)] }];

const TeamPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("team:manage");
  const search = await readSearch(props.searchParams);
  const role = pick(search.role, ["", ...roles] as const);
  const where = role ? { role } : {};
  const list = paginate(await db.staffMember.count({ where }), search.page);
  const members = await db.staffMember.findMany({ where, orderBy: { createdAt: "asc" }, skip: list.skip, take: list.take });
  const names = await getUserNames(members.map((member) => member.userId));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team</h1>
        <p className="text-sm text-muted-foreground mt-1">Give people only the access they need. Owners are set with ADMIN_EMAILS and aren&apos;t listed here.</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {roles.map((item) => (
          <div key={item} className="border rounded-lg p-4">
            <dt className="font-semibold">{roleNames[item]}</dt>
            <dd className="text-sm text-muted-foreground">{roleDescriptions[item]}</dd>
          </div>
        ))}
      </dl>
      <AddStaff />
      <ListControls search={search} filters={filters} />
      {members.length === 0 && <p className="text-muted-foreground">Nobody here yet.</p>}
      {members.map((member) => (
        <div key={member.userId} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4">
          <p className="font-semibold">{names.get(member.userId) || "Unknown"}</p>
          <StaffActions key={member.role} userId={member.userId} role={member.role} />
        </div>
      ))}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default TeamPage;
