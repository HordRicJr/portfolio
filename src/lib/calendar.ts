export type CalendarEvent = { start: Date; minutes: number; title: string; description: string; url: string };

/** 20270622T100000Z */
const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
const endOf = ({ start, minutes }: CalendarEvent) => new Date(start.getTime() + minutes * 60 * 1000);
const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** The format allows 75 bytes per line; longer ones continue after a space. */
function fold(line: string) {
  const encoder = new TextEncoder();
  let folded = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      folded += "\r\n ";
      size = 1;
    }
    folded += char;
    size += bytes;
  }
  return folded;
}

/** An .ics file. Tentative: a booking is a request until it is confirmed by e-mail. */
export function calendarFile(event: CalendarEvent, uid: string, now: Date) {
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ASSOUN Rodrigue//Portfolio//FR",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(event.start)}`,
      `DTEND:${stamp(endOf(event))}`,
      "STATUS:TENTATIVE",
      `SUMMARY:${escape(event.title)}`,
      `DESCRIPTION:${escape(event.description)}`,
      `URL:${event.url}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}

export const googleCalendarUrl = (event: CalendarEvent) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${stamp(event.start)}/${stamp(endOf(event))}`,
    details: `${event.description}\n${event.url}`,
  })}`;
