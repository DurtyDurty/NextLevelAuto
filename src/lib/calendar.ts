import { SHOP } from "@data/shop";
import type { Booking } from "@/lib/types";
import { workOrderText, workOrderTitle } from "@/lib/workOrder";

/**
 * Calendar hand-offs for the shop: an .ics attachment on the work-order email
 * and a one-click "add to Google Calendar" link on the confirmation screen.
 *
 * Times are written as floating local times (no timezone, no Z). The shop is in
 * one timezone and every appointment is local to it, so a floating time is
 * correct and avoids a DST bug class entirely.
 */

/** How long to block on the shop's calendar when we don't know better. */
const DEFAULT_HOURS = 3;

function localStamp(isoDate: string, time: string, addHours = 0): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const dt = new Date(y, m - 1, d, hh + addHours, mm);
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${dt.getFullYear()}${p(dt.getMonth() + 1)}${p(dt.getDate())}` +
    `T${p(dt.getHours())}${p(dt.getMinutes())}00`
  );
}

/** UTC stamp for DTSTAMP, which the spec requires to be absolute. */
function utcStamp(date = new Date()): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** RFC 5545 wants CRLF, escaped separators, and lines folded at 75 octets. */
function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function fold(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [line.slice(0, 75)];
  let rest = line.slice(75);
  while (rest.length > 74) {
    chunks.push(" " + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  if (rest) chunks.push(" " + rest);
  return chunks.join("\r\n");
}

export function buildIcs(b: Booking): string {
  const location = b.loc === "mobile" && b.customer.serviceAddress
    ? b.customer.serviceAddress
    : SHOP.address.oneLine;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Next Level Auto//Booking MVP//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@nextlevelautonj.net`,
    `DTSTAMP:${utcStamp(new Date(b.createdAt))}`,
    `DTSTART:${localStamp(b.date, b.time)}`,
    `DTEND:${localStamp(b.date, b.time, DEFAULT_HOURS)}`,
    `SUMMARY:${icsEscape(workOrderTitle(b))}`,
    `LOCATION:${icsEscape(location)}`,
    `DESCRIPTION:${icsEscape(workOrderText(b))}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.map(fold).join("\r\n") + "\r\n";
}

/** "Add to Google Calendar" URL for the confirmation screen and the email. */
export function googleCalendarUrl(b: Booking): string {
  const location = b.loc === "mobile" && b.customer.serviceAddress
    ? b.customer.serviceAddress
    : SHOP.address.oneLine;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: workOrderTitle(b),
    dates: `${localStamp(b.date, b.time)}/${localStamp(b.date, b.time, DEFAULT_HOURS)}`,
    details: workOrderText(b),
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
