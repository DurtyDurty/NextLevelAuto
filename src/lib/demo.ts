/**
 * Demo mode: the site is a working showpiece, not a booking system.
 *
 * The whole flow stays clickable — calendar, work order, totals, confirmation
 * number — but the booking is kept in memory only and the shop is never
 * emailed. Nothing a visitor does here reaches Otis or a database.
 *
 * It defaults to ON, and going live is the deliberate act of setting
 * NEXT_PUBLIC_DEMO_MODE=false. That direction is on purpose: a forgotten
 * variable leaves a demo looking like a demo, where the opposite default would
 * quietly send a stranger's fake work order to the shop's real inbox.
 *
 * NEXT_PUBLIC_ so the browser can read it too — the confirmation screen and the
 * banner have to say what actually happened, and only this flag knows.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

/** Shown on the confirmation screen, in the work-order record, and in logs. */
export const DEMO_NOTICE =
  "Preview site — no appointment was booked and the shop was not notified.";
