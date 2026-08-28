import type { Booking } from "@/lib/types";
import { SlotTakenError, type BookingStore } from "./types";

/**
 * Demo store: bookings live in memory and are forgotten.
 *
 * This exists so the demo can complete the flow honestly. The alternative — the
 * JSON file store — throws on Vercel's read-only filesystem, which the booking
 * route turns into "We couldn't save that booking", so a visitor clicking
 * through the calendar would hit a 500 at the last step.
 *
 * Capacity is still enforced against whatever this instance has seen, so the
 * slot logic is demonstrable within a session. Serverless spreads requests
 * across instances and recycles them, so two browsers won't agree on what's
 * taken and nothing survives an idle period. That is the correct behaviour for
 * a showpiece: it means no visitor can hold a slot that a real customer would
 * later be told is full.
 */
export function createMemoryStore(): BookingStore {
  const bookings: Booking[] = [];

  return {
    name: "in-memory (demo mode — bookings are not saved)",

    async readAll() {
      return bookings.map((b) => ({ ...b }));
    },

    async insert(booking, slotCapacity) {
      const taken = bookings.filter(
        (b) => b.date === booking.date && b.time === booking.time,
      ).length;
      if (taken >= slotCapacity) throw new SlotTakenError();
      bookings.push({ ...booking });
    },

    async update(id, patch) {
      const i = bookings.findIndex((b) => b.id === id);
      if (i === -1) return null;
      bookings[i] = { ...bookings[i], ...patch };
      return { ...bookings[i] };
    },
  };
}
