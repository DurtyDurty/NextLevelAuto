import type { Booking } from "@/lib/types";

/**
 * The storage boundary. Everything in the app that persists a booking goes
 * through this interface — nothing else knows whether it's a JSON file or
 * Postgres underneath.
 *
 * To add a backend (Supabase, Shopify, Airtable), implement this and register
 * it in ./index.ts. Nothing else changes.
 */
export interface BookingStore {
  /** Human name, for the /admin footer and startup log. */
  readonly name: string;

  /** Every booking on file, unordered. */
  readAll(): Promise<Booking[]>;

  /**
   * Insert a booking, but only if the slot still has room.
   *
   * This is the last line of defence against two customers taking the last
   * 7:00 on the same day: the route checks availability first, but that check
   * and this write are not atomic. Implementations must make the capacity test
   * and the insert atomic, and throw SlotTakenError if the slot filled up in
   * between.
   */
  insert(booking: Booking, slotCapacity: number): Promise<void>;

  /** Patch a booking. Returns null if there's no such id. */
  update(id: string, patch: Partial<Booking>): Promise<Booking | null>;
}

/** Thrown by insert() when the slot filled up between check and write. */
export class SlotTakenError extends Error {
  constructor(message = "That time was taken while you were booking.") {
    super(message);
    this.name = "SlotTakenError";
  }
}
