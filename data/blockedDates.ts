/**
 * Days the shop is closed on top of the weekly schedule in hours.ts.
 * Format: "YYYY-MM-DD". A blocked date is greyed out in the calendar and the
 * reason shows underneath.
 *
 * TODO(Otis): replace these samples with the shop's real closures — holidays,
 * vacation, track weekends.
 */
export interface BlockedDate {
  date: string;
  reason: string;
}

export const BLOCKED_DATES: BlockedDate[] = [
  { date: "2026-09-07", reason: "Labor Day — closed" },
  { date: "2026-11-26", reason: "Thanksgiving — closed" },
  { date: "2026-11-27", reason: "Thanksgiving — closed" },
  { date: "2026-12-24", reason: "Christmas Eve — closed" },
  { date: "2026-12-25", reason: "Christmas — closed" },
  { date: "2027-01-01", reason: "New Year's Day — closed" },
];

const BY_DATE = new Map(BLOCKED_DATES.map((b) => [b.date, b.reason]));

export function blockedReason(isoDate: string): string | undefined {
  return BY_DATE.get(isoDate);
}
