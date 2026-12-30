const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escape = (text: string) => text.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** Calendar files allow at most 75 bytes a line. Longer ones continue on a line starting with a space. */
function fold(line: string) {
  const lines: string[] = [];
  let current = "";
  for (const character of line) {
    if (Buffer.byteLength(current + character) > 74) {
      lines.push(current);
      current = " ";
    }
    current += character;
  }
  return [...lines, current].join("\r\n");
}

/** A file that adds a live class to a phone or computer calendar, with an alert 30 minutes before. */
export function toCalendarFile(event: { id: string; title: string; startsAt: Date; durationMinutes: number; joinUrl: string; createdAt: Date }) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//F-Shujaa//Live classes//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@f-shujaa`,
    `DTSTAMP:${stamp(event.createdAt)}`,
    `DTSTART:${stamp(event.startsAt)}`,
    `DTEND:${stamp(new Date(event.startsAt.getTime() + event.durationMinutes * 60_000))}`,
    `SUMMARY:${escape(event.title)}`,
    `DESCRIPTION:${escape(event.joinUrl)}`,
    `URL:${event.joinUrl}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(event.title)}`,
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].map(fold).join("\r\n");
}

/** Classes that haven't finished yet, soonest first. */
export const getUpcoming = <T extends { startsAt: Date; durationMinutes: number }>(classes: T[], now = new Date()) =>
  classes
    .filter((item) => item.startsAt.getTime() + item.durationMinutes * 60_000 > now.getTime())
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

/** Longest class length, used to find ones that may still be running. */
export const startedRecently = () => new Date(Date.now() - 8 * 60 * 60 * 1000);

export const formatDateTime = (date: Date, language: "en" | "sw" = "en") =>
  date.toLocaleString(language === "sw" ? "sw-KE" : "en-KE", {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Nairobi",
  });
