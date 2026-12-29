"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  activeClassName: string;
  /** Match only this page, not the ones under it. */
  isExact?: boolean;
}

/** A link that shows when you're on its page. */
const NavLink = ({ href, children, className, activeClassName, isExact }: NavLinkProps) => {
  const pathname = usePathname();
  const isActive = pathname === href || (!isExact && pathname.startsWith(`${href}/`));
  return <Link href={href} aria-current={isActive ? "page" : undefined} className={cn(className, isActive && activeClassName)}>{children}</Link>;
};

export default NavLink;
