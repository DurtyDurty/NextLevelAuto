import { NextResponse } from "next/server";
import { updateBooking } from "@/lib/bookings";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/bookings/NLA-12345 — used by /admin to flip a booking to confirmed.
 *
 * TODO(auth): /admin is unauthenticated for the MVP, and so is this. Before
 * this goes anywhere real, put both behind a login.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request body." }, { status: 400 });
  }

  if (body.status !== "confirmed" && body.status !== "pending") {
    return NextResponse.json({ error: "status must be 'confirmed' or 'pending'." }, { status: 400 });
  }

  const updated = await updateBooking(id, { status: body.status });
  if (!updated) return NextResponse.json({ error: "No such booking." }, { status: 404 });

  return NextResponse.json(updated);
}
