/**
 * Shop hours, as the booking calendar reads them.
 *
 * `start`/`end` are the first and last *arrival slot* of the day in 24h time,
 * not the open/close time — the shop closes at 5 but stops taking new arrivals
 * at 2 so there's time to finish the work.
 *
 * Set a day to null to close it.
 */
export interface DayHours {
  /** First arrival slot, "HH:MM". */
  start: string;
  /** Last arrival slot, "HH:MM". */
  end: string;
}

/** Indexed by JS day-of-week: 0 = Sunday. */
export const HOURS: (DayHours | null)[] = [
  null, // Sunday — closed
  { start: "07:00", end: "14:00" }, // Monday
  { start: "07:00", end: "14:00" }, // Tuesday
  { start: "07:00", end: "14:00" }, // Wednesday
  { start: "07:00", end: "14:00" }, // Thursday
  { start: "07:00", end: "14:00" }, // Friday
  { start: "07:00", end: "11:00" }, // Saturday — 7am–1pm, last arrival 11
];

/** Slot length in minutes. Hourly start slots. */
export const SLOT_MINUTES = 60;

/**
 * How many bookings the shop can start in one slot. Two lifts, so two cars can
 * arrive at 7:00. Bump this and the calendar opens up.
 */
export const SLOT_CAPACITY = 2;

/** Earliest a customer can book, in days from today. */
export const MIN_LEAD_DAYS = 1;

/** How far out the calendar goes, in days. */
export const BOOKING_WINDOW_DAYS = 120;

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
