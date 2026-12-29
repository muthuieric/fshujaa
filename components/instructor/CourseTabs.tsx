"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

const tabs = [
  ["Basic Information", "basic"],
  ["Curriculum", "sections"],
  ["Quizzes", "quizzes"],
  ["Assignments", "assignments"],
  ["Announcements", "announcements"],
  ["Live classes", "live"],
  ["Students", "students"],
] as const;

const CourseTabs = ({ courseId }: { courseId: string }) => {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-3">
      {tabs.map(([label, path]) => {
        const href = `/instructor/courses/${courseId}/${path}`;
        return (
          <Link key={path} href={href}>
            <Button type="button" variant={pathname === href ? "default" : "outline"}>{label}</Button>
          </Link>
        );
      })}
    </nav>
  );
};

export default CourseTabs;
