"use client";

import { useT } from "@/lib/i18n/client";
import { List } from "lucide-react";
import React from "react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "../ui/sheet";
import { Button } from "../ui/button";
import Link from "next/link";

interface SectionMenuProps {
  // Published lessons only, in order
  course: { id: string; title: string; sections: { id: string; title: string }[] };
}

const SectionMenu = ({ course }: SectionMenuProps) => {
  const t = useT();
  const publishedSections = course.sections;

  return (
    <div className="z-60 md:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm"><List aria-hidden="true" className="mr-2 h-4 w-4" />{t("Lessons")}</Button>
        </SheetTrigger>
        <SheetContent className="flex flex-col p-0">
          <SheetTitle className="sr-only">Course Sections</SheetTitle>
          <SheetDescription className="sr-only">
            Navigation menu for course sections
          </SheetDescription>
          
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">{course.title}</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-2">
              <Link
                href={`/courses/${course.id}/overview`}
                className={`block p-3 rounded-lg hover:bg-wall`}
              >
                {t("Overview")}
              </Link>
              {publishedSections.map((section, index) => (
                <Link
                  key={section.id}
                  href={`/courses/${course.id}/sections/${section.id}`}
                  className="block p-3 rounded-lg hover:bg-wall"
                >
                  {index + 1}. {section.title}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="p-4 border-t">
            <p className="text-sm text-muted-foreground">
              {t("{count} lessons", { count: publishedSections.length })}
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SectionMenu;