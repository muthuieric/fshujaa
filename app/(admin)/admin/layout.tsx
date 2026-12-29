import Link from "next/link";
import { notFound } from "next/navigation";

import Topbar from "@/components/layout/Topbar";
import { Button } from "@/components/ui/button";
import { can, roleNames, type Permission } from "@/lib/permissions";
import { getRole } from "@/lib/roles";

const links: [label: string, href: string, permission: Permission][] = [
  ["Courses", "/admin/courses", "approvals:manage"],
  ["Instructors", "/admin/instructors", "approvals:manage"],
  ["Reported posts", "/admin/posts", "posts:moderate"],
  ["Learning paths", "/admin/paths", "paths:manage"],
  ["Impact report", "/admin/reports", "reports:view"],
  ["Team", "/admin/team", "team:manage"],
  ["Activity log", "/admin/log", "log:view"],
];

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  const role = await getRole();
  if (!role) return notFound();

  return (
    <>
      <div className="no-print"><Topbar /></div>
      <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">
        <nav className="no-print flex flex-wrap items-center gap-3">
          <Link href="/admin"><Button variant="outline">Overview</Button></Link>
          {links.filter(([, , permission]) => can(role, permission)).map(([label, href]) => (
            <Link key={href} href={href}><Button variant="outline">{label}</Button></Link>
          ))}
          <span className="text-sm text-muted-foreground">Your role: {roleNames[role]}</span>
        </nav>
        {children}
      </div>
    </>
  );
};

export default AdminLayout;
