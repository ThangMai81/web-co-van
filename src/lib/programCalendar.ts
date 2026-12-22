import { programDates } from "@/lib/programEventSchema";
import { siteUrl } from "@/lib/siteUrl";

export type CalendarProgram = { slug: string; title: string; schedule?: string; location?: string };

const HOTLINE = "0935 626 186";
const compact = (iso: string) => iso.replaceAll("-", "");

/** Sự kiện cả ngày: ngày kết thúc trong lịch là ngày KẾ TIẾP (không tính), theo chuẩn iCalendar và Google. */
function dayAfter(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function calendarEvent(program: CalendarProgram) {
  const dates = programDates(program.schedule);
  if (!dates) return null;
  const url = `${siteUrl()}/programs/${program.slug}`;
  return {
    title: `${program.title} · Sunshine Center`,
    start: compact(dates.start),
    end: compact(dayAfter(dates.end)),
    location: program.location?.trim() ?? "",
    details: `Lịch trình: ${program.schedule?.trim()}\nXem chi tiết và đăng ký: ${url}\nHotline: ${HOTLINE}`,
    url,
  };
}

/** Hai cách lưu ngày vào lịch; null khi lịch chương trình không có ngày cụ thể (vd. "Thứ 5 hàng tuần"). */
export function programCalendarLinks(program: CalendarProgram) {
  const event = calendarEvent(program);
  if (!event) return null;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${event.start}/${event.end}`,
    details: event.details,
    location: event.location,
  });
  return {
    google: `https://calendar.google.com/calendar/render?${params}`,
    ics: `/site-api/calendar/${encodeURIComponent(program.slug)}`,
  };
}

const escapeText = (text: string) => text.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** Chuẩn iCalendar: mỗi dòng tối đa 75 byte, phần dư xuống dòng và bắt đầu bằng dấu cách; không cắt giữa một ký tự có dấu. */
function fold(line: string) {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      lines.push(current);
      current = " ";
      size = 1;
    }
    current += char;
    size += bytes;
  }
  return [...lines, current].join("\r\n");
}

export function programIcs(program: CalendarProgram, now = new Date()) {
  const event = calendarEvent(program);
  if (!event) return null;
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Sunshine Center//Website//VI",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${program.slug}@sunshine-center`,
      `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
      `DTSTART;VALUE=DATE:${event.start}`,
      `DTEND;VALUE=DATE:${event.end}`,
      `SUMMARY:${escapeText(event.title)}`,
      ...(event.location ? [`LOCATION:${escapeText(event.location)}`] : []),
      `DESCRIPTION:${escapeText(event.details)}`,
      `URL:${event.url}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}
