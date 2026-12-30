export type SavedLesson = { id: string; course: string; title: string; text: string; savedAt: string; courseId?: string; studentId?: string; isCompleted?: boolean };

const KEY = "fs-offline-lessons";

export function readLessons(): SavedLesson[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser has no room or blocks storage. */
export function writeLessons(lessons: SavedLesson[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lessons));
    return true;
  } catch {
    return false;
  }
}

/** Turns lesson HTML into plain text, keeping paragraphs and list items on their own lines. */
export function htmlToText(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("li").forEach((item) => item.prepend("• "));
  doc.querySelectorAll("p, li, h1, h2, h3, h4, blockquote, pre, br").forEach((block) => block.append("\n"));
  doc.querySelectorAll("br").forEach((lineBreak) => lineBreak.replaceWith("\n"));
  return (doc.body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}
