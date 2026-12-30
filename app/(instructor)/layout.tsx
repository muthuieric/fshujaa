import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { can } from "@/lib/permissions";
import { getRole } from "@/lib/roles";
import Topbar from "@/components/layout/Topbar";
import Sidebar from "@/components/layout/Sidebar";

const InstructorLayout = async ({ children }: { children: React.ReactNode }) => {
  const { userId } = await auth()

  if (!userId) {
    return redirect("/sign-in")
  }

  const role = await getRole();
  if (!can(role, "courses:teach")) {
    return redirect("/teach")
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Topbar />
      <div className="flex-1 flex">
        <Sidebar isAdmin={role === "ADMIN"} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
};

export default InstructorLayout;
