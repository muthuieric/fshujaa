"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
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
  const link = useRef<HTMLAnchorElement>(null);

  // On phones, a row of tabs can be wider than the screen
  useEffect(() => {
    const row = link.current?.parentElement;
    if (!isActive || !link.current || !row || row.scrollWidth <= row.clientWidth) return;
    row.scrollLeft = link.current.offsetLeft - row.offsetLeft - (row.clientWidth - link.current.offsetWidth) / 2;
  }, [isActive]);

  return <Link ref={link} href={href} aria-current={isActive ? "page" : undefined} className={cn(className, isActive && activeClassName)}>{children}</Link>;
};

export default NavLink;
