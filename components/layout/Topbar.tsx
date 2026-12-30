"use client";

import { useT } from "@/lib/i18n/client";
import { UserButton, useAuth } from "@clerk/nextjs";
import { Bell, BookOpen, CalendarDays, Compass, Menu, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { can, type Role } from "@/lib/permissions";
import Logo from "@/components/brand/Logo";
import NavLink from "@/components/layout/NavLink";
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

const tabs = [
  { label: "Courses", path: "/coursescategory", Icon: Compass },
  { label: "Learning", path: "/learning", Icon: BookOpen },
  { label: "Calendar", path: "/calendar", Icon: CalendarDays },
  { label: "Notifications", path: "/notifications", Icon: Bell },
];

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

  const visitorRoutes = [
    { label: "Courses", path: "/coursescategory" },
    { label: "Learning paths", path: "/paths" },
    { label: "Teach", path: "/teach" },
  ];

  // Shown in the phone menu. On larger screens these are on the Learning page
  const learningRoutes = [
    { label: "Learning paths", path: "/paths" },
    { label: "Calendar", path: "/calendar" },
    { label: "My groups", path: "/groups" },
    { label: "My skills profile", path: "/settings/profile" },
  ];

  const sidebarRoutes = [
    { label: "My courses", path: "/instructor/courses" },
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

  const unreadBadge = unread > 0 && (
    <span className="ml-1 rounded-full bg-shujaa px-1.5 py-0.5 text-xs font-bold text-foreground">
      {unread > 99 ? "99+" : unread}
      <span className="sr-only"> {t("unread")}</span>
    </span>
  );
  const menuLink = "flex min-h-11 items-center rounded-md px-3 font-medium hover:bg-wall";

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 md:px-8">
          <Link href="/" aria-label="F-Shujaa" className="shrink-0 rounded-sm"><Logo /></Link>

          <form
            role="search"
            className="relative ml-2 w-full max-w-xs max-md:hidden"
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch();
            }}
          >
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <input
              type="search"
              className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm"
              aria-label={t("Search for courses")}
              placeholder={t("Search for courses")}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </form>

          <div className="ml-auto flex items-center gap-2 lg:gap-3">
            <nav className="flex items-center max-lg:hidden">
              {(isSignedIn ? topRoutes : visitorRoutes).map((route) => (
                <NavLink key={route.path} href={route.path} className="flex h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-wall" activeClassName="font-bold text-rust">
                  {t(route.label)}
                  {route.path === "/notifications" && unreadBadge}
                </NavLink>
              ))}
            </nav>
            <LanguageSwitch />
            {isSignedIn ? (
              <UserButton afterSignOutUrl="/sign-in" />
            ) : (
              <>
                <Link href="/sign-in" className="max-sm:hidden"><Button variant="outline">{t("Sign In")}</Button></Link>
                <Link href="/sign-up"><Button>{t("Start free")}</Button></Link>
              </>
            )}

            <Sheet>
              <SheetTrigger aria-label={t("Menu")} className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-wall lg:hidden">
                <Menu className="h-6 w-6" />
              </SheetTrigger>
              <SheetContent className="flex flex-col gap-1 overflow-y-auto">
                <SheetTitle className="px-3">{t("Menu")}</SheetTitle>
                <SheetDescription className="sr-only">{t("Menu")}</SheetDescription>
                {(isSignedIn ? [...topRoutes, ...learningRoutes] : [...visitorRoutes, { label: "Sign In", path: "/sign-in" }]).map((route) => (
                  <NavLink key={route.path} href={route.path} className={menuLink} activeClassName="bg-wall font-bold text-rust">
                    {t(route.label)}
                    {route.path === "/notifications" && unreadBadge}
                  </NavLink>
                ))}
                {pathName.startsWith("/instructor") && (
                  <div className="mt-2 border-t pt-2">
                    {sidebarRoutes.map((route) => (
                      <NavLink key={route.path} href={route.path} className={menuLink} activeClassName="bg-wall font-bold text-rust">{t(route.label)}</NavLink>
                    ))}
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* The pages students use most, within reach of a thumb */}
      {isSignedIn && (
        <nav id="tab-bar" aria-label={t("Main pages")} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
          {tabs.map(({ label, path, Icon }) => (
            <NavLink key={path} href={path} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground" activeClassName="font-bold text-rust">
              <span className="relative">
                <Icon aria-hidden="true" className="h-6 w-6" />
                {path === "/notifications" && unread > 0 && <span className="absolute -right-3 -top-1.5">{unreadBadge}</span>}
              </span>
              {t(label)}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
};

export default Topbar;
