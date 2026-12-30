import { readLessons, writeLessons } from "@/lib/offline";

/** Lessons finished without a connection, kept on the device until they can be saved. */
export type FinishedLesson = { studentId: string; courseId: string; sectionId: string; completedAt: string };

const KEY = "fs-finished-offline";

export function readFinished(): FinishedLesson[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function write(items: FinishedLesson[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

const isSame = (a: FinishedLesson, b: Omit<FinishedLesson, "completedAt">) => a.studentId === b.studentId && a.sectionId === b.sectionId;

/** Returns false when the browser has no room or blocks storage. */
export function addFinished(item: Omit<FinishedLesson, "completedAt">) {
  const items = readFinished();
  // The first time they finished it is the one that counts
  if (items.some((other) => isSame(other, item))) return true;
  return write([...items, { ...item, completedAt: new Date().toISOString() }]);
}

export function removeFinished(item: FinishedLesson, isSaved: boolean) {
  write(readFinished().filter((other) => !isSame(other, item)));
  if (isSaved) writeLessons(readLessons().map((lesson) => (lesson.id === item.sectionId && lesson.studentId === item.studentId ? { ...lesson, isCompleted: true } : lesson)));
}
