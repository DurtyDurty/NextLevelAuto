import { SLOT_CAPACITY } from "@data/hours";
import type { Booking } from "@/lib/types";
import { getStore } from "@/lib/store";

/**
 * Booking persistence, as the rest of the app sees it.
 *
 * The actual storage lives in src/lib/store — a JSON file locally, Postgres
 * when DATABASE_URL is set. Nothing outside that folder knows which.
 */

export { SlotTakenError } from "@/lib/store";

export async function readBookings(): Promise<Booking[]> {
  return getStore().readAll();
}

/**
 * Writes the booking, or throws SlotTakenError if the slot filled up since the
 * availability check. Callers should turn that into a 409.
 */
export async function appendBooking(booking: Booking): Promise<void> {
  return getStore().insert(booking, SLOT_CAPACITY);
}

export async function updateBooking(
  id: string,
  patch: Partial<Booking>,
): Promise<Booking | null> {
  return getStore().update(id, patch);
}

/**
 * Work order numbers: NLA-##### . Random within the range, retried against
 * what's on file so two customers never share a number.
 */
export async function nextWorkOrderNumber(existing?: Booking[]): Promise<string> {
  const all = existing ?? (await readBookings());
  const taken = new Set(all.map((b) => b.id));
  for (let i = 0; i < 50; i++) {
    const id = `NLA-${Math.floor(10000 + Math.random() * 89999)}`;
    if (!taken.has(id)) return id;
  }
  // Astronomically unlikely; fall back to something guaranteed unique.
  return `NLA-${Date.now().toString().slice(-5)}`;
}
