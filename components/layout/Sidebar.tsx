"use client";

import { BarChart4, BookOpen, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Sidebar = ({ isAdmin }: { isAdmin: boolean }) => {
  const pathname = usePathname();

  const sidebarRoutes = [
    { icon: <BookOpen />, label: "My courses", path: "/instructor/courses" },
    {
      icon: <BarChart4 />,
      label: "Performance",
      path: "/instructor/performance",
    },
    { icon: <Users />, label: "Groups", path: "/instructor/groups" },
    ...(isAdmin ? [{ icon: <ShieldCheck />, label: "Admin", path: "/admin" }] : []),
  ];

  return (
    <div className="max-md:hidden flex w-60 shrink-0 flex-col gap-1 border-r p-4 text-sm font-medium">
      {sidebarRoutes.map((route) => (
        <Link
          href={route.path}
          key={route.path}
          className={`flex min-h-11 items-center gap-3 rounded-md px-3 hover:bg-wall ${pathname.startsWith(route.path) ? "bg-wall font-bold text-rust" : ""}`}
        >
          {route.icon} {route.label}
        </Link>
      ))}
    </div>
  );
};

export default Sidebar;
