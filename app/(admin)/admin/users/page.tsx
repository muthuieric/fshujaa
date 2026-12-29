import { auth, clerkClient } from "@clerk/nextjs/server";
import RoleSelect from "@/components/admin/RoleSelect";
import ListControls, { type ListFilter } from "@/components/custom/ListControls";
import Pagination from "@/components/custom/Pagination";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { paginate, pick, readSearch, type SearchParams } from "@/lib/listing";
import type { Role } from "@/lib/permissions";
import { mainAdminEmails } from "@/lib/adminEmails";
import { isMainAdmin, requirePage } from "@/lib/roles";
import { getUsers, searchUsers } from "@/lib/users";

const filters: ListFilter[] = [
  { name: "role", label: "Show", options: [["ALL", "Everyone"], ["ADMIN", "Admins"], ["INSTRUCTOR", "Instructors"]] },
  { name: "sort", label: "Sort by", options: [["newest", "Joined last"], ["oldest", "Joined first"], ["name", "First name"]] },
];

const UsersPage = async (props: { searchParams: SearchParams }) => {
  await requirePage("users:manage");
  const [{ userId: myId }, search, clerk] = await Promise.all([auth(), readSearch(props.searchParams), clerkClient()]);
  const show = pick(search.role, ["ALL", "ADMIN", "INSTRUCTOR"]);
  const sort = pick(search.sort, ["newest", "oldest", "name"]);

  // Accounts live in Clerk and roles in our database
  const loadPage = async () => {
    if (show === "ALL") {
      const query = search.q ? { query: search.q } : {};
      const list = paginate(await clerk.users.getCount(query), search.page);
      const orderBy = ({ newest: "-created_at", oldest: "+created_at", name: "+first_name" } as const)[sort];
      return { list, users: (await clerk.users.getUserList({ ...query, orderBy, limit: list.take, offset: list.skip })).data };
    }
    const admins = (await db.staffMember.findMany({ select: { userId: true } })).map((row) => row.userId);
    if (mainAdminEmails().length > 0) {
      const { data } = await clerk.users.getUserList({ emailAddress: mainAdminEmails(), limit: 100 });
      admins.push(...data.filter(isMainAdmin).map((user) => user.id));
    }
    const ids =
      show === "ADMIN"
        ? Array.from(new Set(admins))
        : (await db.instructor.findMany({ where: { status: "APPROVED", userId: { notIn: admins } }, select: { userId: true } })).map((row) => row.userId);
    const all = await getUsers(search.q ? await searchUsers(ids, search.q) : ids);
    all.sort((a, b) => (sort === "name" ? (a.firstName || "").localeCompare(b.firstName || "") : sort === "oldest" ? a.createdAt - b.createdAt : b.createdAt - a.createdAt));
    const list = paginate(all.length, search.page);
    return { list, users: all.slice(list.skip, list.skip + list.take) };
  };
  const { list, users } = await loadPage();

  const ids = users.map((user) => user.id);
  const [staff, instructors] = await Promise.all([
    db.staffMember.findMany({ where: { userId: { in: ids } }, select: { userId: true } }),
    db.instructor.findMany({ where: { userId: { in: ids }, status: "APPROVED" }, select: { userId: true } }),
  ]);
  const roleOf = (id: string): Role =>
    staff.some((row) => row.userId === id) ? "ADMIN" : instructors.some((row) => row.userId === id) ? "INSTRUCTOR" : "STUDENT";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Users ({list.total})</h1>
        <p className="text-sm text-muted-foreground mt-1">Everyone starts as a student. Admins can do everything, so keep them few.</p>
      </div>
      <ListControls search={search} filters={filters} searchLabel="Search names and emails" />
      {users.length === 0 && <p className="text-muted-foreground">Nobody here.</p>}
      {users.map((user) => {
        const name = user.fullName || user.username || "No name";
        const isFixed = isMainAdmin(user) || user.id === myId;
        return (
          <div key={user.id} className="flex flex-wrap justify-between items-center gap-3 border rounded-lg p-4">
            <div className="min-w-0">
              <p className="font-semibold">{name}{user.id === myId && " (you)"}</p>
              <p className="text-sm text-muted-foreground break-all">{user.primaryEmailAddress?.emailAddress}</p>
            </div>
            {isFixed ? <Badge variant="outline">{isMainAdmin(user) ? "Main admin" : "Admin"}</Badge> : <RoleSelect key={roleOf(user.id)} userId={user.id} name={name} role={roleOf(user.id)} />}
          </div>
        );
      })}
      <Pagination {...list} search={search} />
    </div>
  );
};

export default UsersPage;
