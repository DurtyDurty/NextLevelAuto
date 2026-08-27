import { createJsonFileStore } from "./jsonFile";
import { createPostgresStore } from "./postgres";
import type { BookingStore } from "./types";

export { SlotTakenError } from "./types";
export type { BookingStore } from "./types";

/**
 * Picks the backend from the environment:
 *
 *   DATABASE_URL set  -> Postgres. Bookings persist, the calendar blocks taken
 *                        slots, /admin shows real history.
 *   not set           -> data/bookings.json, so `npm run dev` needs no setup.
 *
 * Vercel Postgres and Neon both expose POSTGRES_URL as well; we accept either
 * so the integration's default env var works without renaming anything.
 */
let store: BookingStore | null = null;

export function getStore(): BookingStore {
  if (store) return store;

  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  store = url ? createPostgresStore(url) : createJsonFileStore();

  console.log(`[store] using ${store.name}`);

  if (!url && process.env.VERCEL) {
    console.warn(
      "[store] WARNING: running on Vercel with no DATABASE_URL. Bookings will " +
        "be emailed but NOT saved, and the calendar will not block booked slots.",
    );
  }

  return store;
}
