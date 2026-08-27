import { readBookings } from "@/lib/bookings";
import { buildIcs } from "@/lib/calendar";

export const dynamic = "force-dynamic";

/** GET /api/bookings/NLA-12345/calendar.ics — the appointment as a calendar file. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const booking = (await readBookings()).find((b) => b.id === id);

  if (!booking) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(buildIcs(booking), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${booking.id}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
