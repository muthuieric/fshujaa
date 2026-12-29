import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { canTeach, getRole } from "@/lib/roles";
import Topbar from "@/components/layout/Topbar";
import Sidebar from "@/components/layout/Sidebar";

const InstructorLayout = async ({ children }: { children: React.ReactNode }) => {
  const { userId } = await auth()

  if (!userId) {
    return redirect("/sign-in")
  }

  if (!(await canTeach(userId))) {
    return redirect("/teach")
  }

  return (
    <div className="h-full flex flex-col">
      <Topbar />
      <div className="flex-1 flex">
        <Sidebar isStaff={!!(await getRole())} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
};

export default InstructorLayout;
