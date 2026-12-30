"use client";

import { useEffect } from "react";
import { savePosition } from "@/lib/savePosition";

/** Remembers the last lesson a student opened, so My Learning can bring them back to the right course. */
const LessonOpened = ({ courseId, sectionId }: { courseId: string; sectionId: string }) => {
  useEffect(() => savePosition(courseId, sectionId), [courseId, sectionId]);
  return null;
};

export default LessonOpened;
