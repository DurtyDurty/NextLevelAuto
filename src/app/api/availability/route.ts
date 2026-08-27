import { NextResponse } from "next/server";
import { readBookings } from "@/lib/bookings";
import {
  availabilityForDate,
  firstBookableDate,
  lastBookableDate,
  unavailableDates,
} from "@/lib/availability";
import { toISODate } from "@/lib/format";

/** Availability changes as bookings land, so never cache it. */
export const dynamic = "force-dynamic";

/**
 * GET /api/availability
 *   -> { minDate, maxDate, unavailableDates } for greying out the calendar.
 *
 * GET /api/availability?date=YYYY-MM-DD
 *   -> DayAvailability for that one day, including per-slot state.
 */
export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date");
  const bookings = await readBookings();

  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Bad date format." }, { status: 400 });
    }
    return NextResponse.json(availabilityForDate(date, bookings));
  }

  return NextResponse.json({
    minDate: toISODate(firstBookableDate()),
    maxDate: toISODate(lastBookableDate()),
    unavailableDates: unavailableDates(bookings),
  });
}
