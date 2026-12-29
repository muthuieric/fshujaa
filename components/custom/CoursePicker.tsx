"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CoursePickerProps {
  courses: { id: string; title: string }[];
  value: string[];
  onChange: (ids: string[]) => void;
  /** Show buttons that change the order. */
  isOrdered?: boolean;
}

const CoursePicker = ({ courses, value, onChange, isOrdered }: CoursePickerProps) => {
  const move = (index: number, by: number) => {
    const next = [...value];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Courses</legend>
      <ol className="space-y-2">
        {value.map((id, index) => {
          const title = courses.find((course) => course.id === id)?.title || "Unpublished course";
          return (
            <li key={id} className="flex items-center gap-2 border rounded-md pl-3 text-sm">
              <span className="flex-1 min-w-0 py-2">{isOrdered && `${index + 1}. `}{title}</span>
              {isOrdered && (
                <>
                  <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${title} up`}><ArrowUp className="h-4 w-4" /></Button>
                  <Button type="button" variant="ghost" size="icon" disabled={index === value.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${title} down`}><ArrowDown className="h-4 w-4" /></Button>
                </>
              )}
              <Button type="button" variant="ghost" size="icon" onClick={() => onChange(value.filter((item) => item !== id))} aria-label={`Remove ${title}`}><X className="h-4 w-4" /></Button>
            </li>
          );
        })}
      </ol>
      <select
        aria-label="Add a course"
        value=""
        onChange={(e) => e.target.value && onChange([...value, e.target.value])}
        className="w-full border rounded-md px-3 py-2 text-sm bg-white"
      >
        <option value="">Add a course</option>
        {courses.filter((course) => !value.includes(course.id)).map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
    </fieldset>
  );
};

export default CoursePicker;
