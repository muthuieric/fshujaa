import Link from "next/link";
import { notFound } from "next/navigation";

import Topbar from "@/components/layout/Topbar";
import { Button } from "@/components/ui/button";
import { isAdmin } from "@/lib/roles";

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  if (!(await isAdmin())) return notFound();

  return (
    <>
      <div className="no-print"><Topbar /></div>
      <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">
        <nav className="no-print flex gap-3">
          <Link href="/admin"><Button variant="outline">Approvals</Button></Link>
          <Link href="/admin/paths"><Button variant="outline">Learning paths</Button></Link>
          <Link href="/admin/reports"><Button variant="outline">Impact report</Button></Link>
        </nav>
        {children}
      </div>
    </>
  );
};

export default AdminLayout;
