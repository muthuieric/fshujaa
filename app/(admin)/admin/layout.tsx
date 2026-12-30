import { notFound } from "next/navigation";

import Topbar from "@/components/layout/Topbar";
import NavLink from "@/components/layout/NavLink";
import { can, type Permission } from "@/lib/permissions";
import { getRole } from "@/lib/roles";

const links: [label: string, href: string, permission: Permission][] = [
  ["Users", "/admin/users", "users:manage"],
  ["Courses", "/admin/courses", "approvals:manage"],
  ["Instructors", "/admin/instructors", "approvals:manage"],
  ["Reported posts", "/admin/posts", "posts:moderate"],
  ["Learning paths", "/admin/paths", "paths:manage"],
  ["Payments", "/admin/payments", "payments:manage"],
  ["Messages", "/admin/messages", "messages:manage"],
  ["Parent consent", "/admin/consents", "consents:manage"],
  ["Impact report", "/admin/reports", "reports:view"],
  ["Activity log", "/admin/log", "log:view"],
  ["Errors", "/admin/errors", "errors:view"],
];

const tab = "flex h-11 shrink-0 items-center border-b-[3px] border-transparent px-3 text-sm font-medium hover:bg-wall";
const active = "border-shujaa font-bold";

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  const role = await getRole();
  if (role !== "ADMIN") return notFound();

  return (
    <>
      <div className="no-print"><Topbar /></div>
      <div className="no-print mx-auto w-full max-w-[1400px] px-4 pt-6 md:px-8">
        <nav aria-label="Admin" className="no-print -mx-4 flex gap-1 overflow-x-auto border-b px-4 md:mx-0 md:flex-wrap md:px-0">
          <NavLink href="/admin" isExact className={tab} activeClassName={active}>Overview</NavLink>
          {links.filter(([, , permission]) => can(role, permission)).map(([label, href]) => (
            <NavLink key={href} href={href} className={tab} activeClassName={active}>{label}</NavLink>
          ))}
        </nav>
      </div>
      {children}
    </>
  );
};

export default AdminLayout;
