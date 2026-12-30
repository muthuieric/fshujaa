/** Small and unimportant enough to fail quietly. `keepalive` lets it finish while the page is closing. */
export function savePosition(courseId: string, sectionId: string, videoSeconds?: number) {
  fetch(`/api/courses/${courseId}/sections/${sectionId}/progress`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoSeconds }),
    keepalive: true,
  }).catch(() => {});
}
