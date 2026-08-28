import { NextResponse } from "next/server";
import { CATALOG } from "@data/catalog";
import { VEHICLES } from "@data/vehicles";
import type {
  Booking,
  ServicePackage,
  WorkOrderPart,
  WorkOrderService,
  WorkOrderState,
} from "@/lib/types";
import { isSlotBookable } from "@/lib/availability";
import {
  SlotTakenError,
  appendBooking,
  nextWorkOrderNumber,
  readBookings,
  updateBooking,
} from "@/lib/bookings";
import { googleCalendarUrl } from "@/lib/calendar";
import { sendWorkOrder } from "@/lib/email";
import { calcTotals } from "@/lib/workOrder";

export const dynamic = "force-dynamic";

/**
 * TODO(Stripe): when PAYMENTS_ENABLED is true, create a PaymentIntent for
 * totals.dueToday before writing the booking, and set depositStatus from the
 * confirmed charge. Until then the deposit is recorded, never collected.
 */
const PAYMENTS_ENABLED = process.env.PAYMENTS_ENABLED === "true";

/**
 * Every service the site offers — bundles, à la carte menu and installs alike —
 * flattened, so we can price any of them by id.
 */
const SERVICES_BY_ID = new Map<string, ServicePackage>(
  VEHICLES.flatMap((v) => [...v.services, ...v.menu, ...v.installs]).map((s) => [s.id, s]),
);

/** Every part the site offers, flattened, so we can price by id. */
const PARTS_BY_ID = new Map(
  [...CATALOG, ...VEHICLES.flatMap((v) => v.parts)].map((p) => [p.id, p]),
);

export async function POST(request: Request) {
  let draft: WorkOrderState;
  try {
    draft = (await request.json()) as WorkOrderState;
  } catch {
    return bad("That didn't come through. Try again, or call the shop.");
  }

  // --- shape and presence ---------------------------------------------------
  const name = str(draft?.name);
  const phone = str(draft?.phone);
  const date = str(draft?.date);
  const time = str(draft?.time);
  const loc = draft?.loc === "mobile" ? "mobile" : "shop";

  if (!name) return bad("We need a name on the work order.");
  if (!phone) return bad("We need a phone number to confirm.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad("Pick a date.");
  if (!/^\d{2}:\d{2}$/.test(time)) return bad("Pick an arrival time.");
  if (!draft?.policyAccepted) return bad("Please accept the customer-supplied parts policy.");
  if (loc === "mobile" && !str(draft?.serviceAddress)) {
    return bad("Mobile service needs an address.");
  }

  // --- reprice from the catalog, never from the client ----------------------
  // The browser sends ids; prices come from /data. A tampered request can't
  // book a $1,150 cooling refresh for $1.
  // Deduplicated by id, so a replayed request can't bill the same job twice.
  const services: WorkOrderService[] = [];
  const seenServices = new Set<string>();
  for (const line of Array.isArray(draft?.services) ? draft.services : []) {
    const svc = line?.id ? SERVICES_BY_ID.get(line.id) : undefined;
    if (!svc) return bad("One of those services is no longer offered. Remove it and try again.");
    if (seenServices.has(svc.id)) continue;
    seenServices.add(svc.id);
    services.push({
      id: svc.id,
      n: svc.n + (svc.labor ? " (labor)" : ""),
      p: svc.p,
      d: svc.d,
      quote: svc.quote,
      t: svc.t,
    });
  }

  const parts: WorkOrderPart[] = [];
  for (const line of Array.isArray(draft?.parts) ? draft.parts : []) {
    const part = PARTS_BY_ID.get(line?.id);
    if (!part) return bad("One of those parts is no longer listed. Remove it and try again.");
    parts.push({
      id: part.id,
      n: part.n,
      p: part.p,
      quote: part.quote,
      mode: line?.mode === "home" ? "home" : "shop",
    });
  }

  if (services.length === 0 && parts.length === 0) {
    return bad("Add a service or a part before booking.");
  }

  // --- is that slot actually free? -----------------------------------------
  const existing = await readBookings();
  const bookable = isSlotBookable(date, time, existing);
  if (!bookable.ok) return bad(bookable.error, 409);

  // --- build it -------------------------------------------------------------
  const totals = calcTotals({ services, parts, loc });

  const booking: Booking = {
    id: await nextWorkOrderNumber(existing),
    createdAt: new Date().toISOString(),
    status: "pending",
    vehicle: {
      slug: VEHICLES.some((v) => v.slug === draft?.vehicleSlug) ? draft.vehicleSlug : null,
      year: str(draft?.year),
      model: str(draft?.model),
      miles: str(draft?.miles),
    },
    services,
    parts,
    loc,
    date,
    time,
    notes: str(draft?.notes),
    customer: {
      name,
      email: str(draft?.email),
      phone,
      city: str(draft?.city),
      serviceAddress: str(draft?.serviceAddress),
    },
    totals,
    depositStatus: PAYMENTS_ENABLED ? "paid" : "stubbed-unpaid",
    notification: { emailed: false, detail: "not attempted" },
  };

  // Claim the slot first. The availability check above and this write are not
  // atomic, so the store re-tests capacity as it inserts — if someone took the
  // last 7:00 while this customer was typing, we find out here and haven't yet
  // emailed the shop a work order we're about to reject.
  try {
    await appendBooking(booking);
  } catch (err) {
    if (err instanceof SlotTakenError) return bad(err.message, 409);
    console.error("[bookings] failed to persist", err);
    return bad("We couldn't save that booking. Call the shop and we'll take it by phone.", 500);
  }

  // The slot is ours; now tell the shop. If the email fails the booking still
  // stands, and both the record and the confirmation screen say so plainly.
  booking.notification = await sendWorkOrder(booking);
  await updateBooking(booking.id, { notification: booking.notification }).catch((err) => {
    console.error("[bookings] saved, but couldn't record delivery status", err);
  });

  return NextResponse.json({
    id: booking.id,
    date: booking.date,
    time: booking.time,
    googleCalendarUrl: googleCalendarUrl(booking),
    icsUrl: `/api/bookings/${booking.id}/calendar.ics`,
    heldParts: parts.filter((p) => p.mode === "shop").map((p) => p.n),
    emailed: booking.notification.emailed,
    notificationDetail: booking.notification.detail,
    totals,
  });
}

/** GET /api/bookings — everything on file, for /admin. */
export async function GET() {
  return NextResponse.json(await readBookings());
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}
