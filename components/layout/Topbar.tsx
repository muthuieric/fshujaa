"use client";

import { useT } from "@/lib/i18n/client";
import { UserButton, useAuth } from "@clerk/nextjs";
import { Menu, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { can, type Role } from "@/lib/permissions";
import LanguageSwitch from "@/components/layout/LanguageSwitch";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const Topbar = () => {
  const t = useT();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const pathName = usePathname();

  const [role, setRole] = useState<Role | null>(null);
  const [isReady, setIsReady] = useState(true);
  useEffect(() => {
    if (!isSignedIn) return;
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : { role: null }))
      .then((me) => {
        setRole(me.role);
        setIsReady(me.isReady !== false);
      })
      .catch(() => {});
  }, [isSignedIn]);

  // New accounts say whether they're an adult first. The server refuses to save anything until then
  useEffect(() => {
    const isOpen = ["/welcome", "/privacy", "/terms", "/contact", "/guardian", "/settings/account"].includes(pathName);
    if (!isReady && !isOpen) router.replace("/welcome");
  }, [isReady, pathName, router]);

  const topRoutes = [
    { label: "Courses", path: "/coursescategory" }, 
    { label: "Learning", path: "/learning" },
    { label: "Notifications", path: "/notifications" },
    { label: "Certificates", path: "/certificates" },
    // Only links the person can use. The pages check the role themselves too
    ...(can(role, "courses:teach") ? [{ label: "Instructor", path: "/instructor/courses" }] : []),
    ...(role === "ADMIN" ? [{ label: "Admin", path: "/admin" }] : []),
  ];

  // Shown in the phone menu. On larger screens these are on the Learning page
  const learningRoutes = [
    { label: "Learning paths", path: "/paths" },
    { label: "Calendar", path: "/calendar" },
    { label: "My groups", path: "/groups" },
    { label: "My skills profile", path: "/settings/profile" },
  ];

  const sidebarRoutes = [
    { label: "Lessons", path: "/instructor/courses" },
    { label: "Performance", path: "/instructor/performance" },
    { label: "Groups", path: "/instructor/groups" },
  ];

  // Checks for new notifications whenever the page changes
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!isSignedIn) return;
    let isCurrent = true;
    fetch("/api/me?only=unread")
      .then((res) => (res.ok ? res.json() : { unread: 0 }))
      .then(({ unread }) => isCurrent && setUnread(unread))
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, [isSignedIn, pathName]);

  const [searchInput, setSearchInput] = useState("");

  const handleSearch = () => {
    if (searchInput.trim() !== "") {
      router.push(`/search?query=${encodeURIComponent(searchInput)}`);
    }
    setSearchInput("");
  };

  return (
    <div className="flex justify-between items-center p-4">
      <Link href="/">
          <p className="pl-4 text-gray-800 font-bold text-4xl ">
          F-<span className="text-shujaa hover:text-shujaa-dark">Shujaa</span>
          </p>
      </Link>

      <div className="max-md:hidden w-[400px] rounded-full flex">
        <input
          className="flex-grow bg-[#FFF8EB] rounded-l-full border-none outline-none text-sm pl-4 py-3"
          aria-label={t("Search for courses")}
          placeholder={t("Search for courses")}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button
          className="bg-shujaa rounded-r-full border-none outline-none cursor-pointer px-4 py-3 hover:bg-shujaa-dark"
          disabled={searchInput.trim() === ""}
          onClick={handleSearch}
        >
          <Search className="h-4 w-4" />
        </button>
      </div>

      <div className="flex gap-6 items-center">
        <div className="max-lg:hidden flex gap-6">
          {topRoutes.map((route) => (
            <Link
              href={route.path}
              key={route.path}
              className="text-sm font-medium hover:text-shujaa"
            >
              {t(route.label)}
              {route.path === "/notifications" && unread > 0 && (
                <span className="ml-1 rounded-full bg-shujaa px-1.5 py-0.5 text-xs font-bold text-black">
                  {unread > 99 ? "99+" : unread}
                  <span className="sr-only"> {t("unread")}</span>
                </span>
              )}
            </Link>
          ))}
        </div>

        <div className="z-20 lg:hidden">
          <Sheet>
            <SheetTrigger aria-label={t("Menu")}>
              <Menu className="w-5 h-5" />
            </SheetTrigger>
            <SheetContent className="flex flex-col gap-4">
              <SheetTitle className="sr-only">{t("Menu")}</SheetTitle>
              <SheetDescription className="sr-only">{t("Menu")}</SheetDescription>
              <div className="flex flex-col gap-4">
                {topRoutes.map((route) => (
                  <Link
                    href={route.path}
                    key={route.path}
                    className="text-sm font-medium hover:text-shujaa"
                  >
                    {t(route.label)}
                    {route.path === "/notifications" && unread > 0 && (
                      <span className="ml-1 rounded-full bg-shujaa px-1.5 py-0.5 text-xs font-bold text-black">
                        {unread > 99 ? "99+" : unread}
                        <span className="sr-only"> {t("unread")}</span>
                      </span>
                    )}
                  </Link>
                ))}
              </div>
              
              <div className="flex flex-col gap-4 border-t pt-4">
                {learningRoutes.map((route) => (
                  <Link href={route.path} key={route.path} className="text-sm font-medium hover:text-shujaa">{t(route.label)}</Link>
                ))}
              </div>

              {pathName.startsWith("/instructor") && (
                <div className="flex flex-col gap-4">
                  {sidebarRoutes.map((route) => (
                    <Link
                      href={route.path}
                      key={route.path}
                      className="text-sm font-medium hover:text-shujaa"
                    >
                      {t(route.label)}
                    </Link>
                  ))}
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>

        <LanguageSwitch />

        {isSignedIn ? (
          <UserButton afterSignOutUrl="/sign-in" />
        ) : (
          <Link href="/sign-in">
            <Button>{t("Sign In")}</Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Topbar;
