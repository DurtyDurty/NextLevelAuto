import { blockedReason } from "@data/blockedDates";
import {
  BOOKING_WINDOW_DAYS,
  HOURS,
  MIN_LEAD_DAYS,
  SLOT_CAPACITY,
  SLOT_MINUTES,
} from "@data/hours";
import type { Booking, DayAvailability, Slot } from "@/lib/types";
import { fromISODate, slotLabel, toISODate } from "@/lib/format";

/**
 * Turns /data/hours.ts + /data/blockedDates.ts + existing bookings into the set
 * of dates and times a customer may actually pick.
 *
 * Pure functions on purpose: the calendar component and the POST /api/bookings
 * validator both call these, so the client can't offer a slot the server would
 * refuse.
 */

/** Every arrival slot a given weekday offers, ignoring bookings. */
export function slotsForDate(isoDate: string): string[] {
  const hours = HOURS[fromISODate(isoDate).getDay()];
  if (!hours) return [];

  const toMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const out: string[] = [];
  for (let m = toMinutes(hours.start); m <= toMinutes(hours.end); m += SLOT_MINUTES) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

/** First bookable date, honoring the lead time. */
export function firstBookableDate(today = new Date()): Date {
  const d = new Date(today);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + MIN_LEAD_DAYS);
  return d;
}

/** Last bookable date. */
export function lastBookableDate(today = new Date()): Date {
  const d = new Date(today);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + BOOKING_WINDOW_DAYS);
  return d;
}

/** Why this date can't be booked, or undefined if it can. */
export function dateUnavailableReason(
  isoDate: string,
  today = new Date(),
): string | undefined {
  const date = fromISODate(isoDate);

  if (date < firstBookableDate(today)) {
    return MIN_LEAD_DAYS === 1
      ? "Same-day booking isn't available online — call the shop."
      : `Bookings open ${MIN_LEAD_DAYS} days out.`;
  }
  if (date > lastBookableDate(today)) return "Too far out to book online yet.";

  const blocked = blockedReason(isoDate);
  if (blocked) return blocked;

  if (!HOURS[date.getDay()]) return "Closed Sundays.";

  return undefined;
}

/**
 * Full availability for one day, including which individual slots are taken.
 * `bookings` is every booking on record; we filter by date here.
 */
export function availabilityForDate(
  isoDate: string,
  bookings: Booking[],
  today = new Date(),
): DayAvailability {
  const reason = dateUnavailableReason(isoDate, today);
  const times = slotsForDate(isoDate);

  if (reason || times.length === 0) {
    return {
      date: isoDate,
      open: false,
      reason: reason ?? "Closed.",
      slots: times.map((time) => ({
        time,
        label: slotLabel(time),
        available: false,
        reason: reason ?? "Closed.",
      })),
    };
  }

  const takenCount = new Map<string, number>();
  for (const b of bookings) {
    if (b.date !== isoDate) continue;
    takenCount.set(b.time, (takenCount.get(b.time) ?? 0) + 1);
  }

  const slots: Slot[] = times.map((time) => {
    const taken = takenCount.get(time) ?? 0;
    const available = taken < SLOT_CAPACITY;
    return {
      time,
      label: slotLabel(time),
      available,
      reason: available ? undefined : "Already booked.",
    };
  });

  return {
    date: isoDate,
    open: slots.some((s) => s.available),
    reason: slots.some((s) => s.available) ? undefined : "Fully booked.",
    slots,
  };
}

/**
 * Every date in the booking window that has no availability left. The calendar
 * disables these; the customer never sees a date they can't take.
 */
export function unavailableDates(bookings: Booking[], today = new Date()): string[] {
  const out: string[] = [];
  const start = firstBookableDate(today);
  const end = lastBookableDate(today);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = toISODate(d);
    if (!availabilityForDate(iso, bookings, today).open) out.push(iso);
  }
  return out;
}

/** Server-side guard for POST /api/bookings. */
export function isSlotBookable(
  isoDate: string,
  time: string,
  bookings: Booking[],
  today = new Date(),
): { ok: true } | { ok: false; error: string } {
  const day = availabilityForDate(isoDate, bookings, today);
  if (!day.open) return { ok: false, error: day.reason ?? "That date isn't available." };

  const slot = day.slots.find((s) => s.time === time);
  if (!slot) return { ok: false, error: "That arrival time isn't offered on that day." };
  if (!slot.available) return { ok: false, error: slot.reason ?? "That time is taken." };

  return { ok: true };
}
