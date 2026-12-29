import Link from "next/link";
import { notFound } from "next/navigation";

import Topbar from "@/components/layout/Topbar";
import { Button } from "@/components/ui/button";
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

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  const role = await getRole();
  if (role !== "ADMIN") return notFound();

  return (
    <>
      <div className="no-print"><Topbar /></div>
      <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">
        <nav className="no-print flex flex-wrap items-center gap-3">
          <Link href="/admin"><Button variant="outline">Overview</Button></Link>
          {links.filter(([, , permission]) => can(role, permission)).map(([label, href]) => (
            <Link key={href} href={href}><Button variant="outline">{label}</Button></Link>
          ))}
        </nav>
        {children}
      </div>
    </>
  );
};

export default AdminLayout;
