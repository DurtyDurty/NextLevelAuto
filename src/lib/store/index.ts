import { DEMO_MODE } from "@/lib/demo";
import { createJsonFileStore } from "./jsonFile";
import { createMemoryStore } from "./memory";
import { createPostgresStore } from "./postgres";
import type { BookingStore } from "./types";

export { SlotTakenError } from "./types";
export type { BookingStore } from "./types";

/**
 * Picks the backend from the environment, most deliberate choice first:
 *
 *   demo mode         -> memory. The flow works end to end and forgets.
 *   DATABASE_URL set  -> Postgres. Bookings persist, the calendar blocks taken
 *                        slots, /admin shows real history.
 *   on Vercel, unset  -> memory, with a warning. The filesystem there is
 *                        read-only, so the JSON store would throw and turn the
 *                        last step of the booking flow into a 500.
 *   otherwise         -> data/bookings.json, so `npm run dev` needs no setup.
 *
 * Vercel Postgres and Neon both expose POSTGRES_URL as well; we accept either
 * so the integration's default env var works without renaming anything.
 */
let store: BookingStore | null = null;

export function getStore(): BookingStore {
  if (store) return store;

  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

  if (DEMO_MODE) {
    store = createMemoryStore();
  } else if (url) {
    store = createPostgresStore(url);
  } else if (process.env.VERCEL) {
    console.warn(
      "[store] WARNING: live mode on Vercel with no DATABASE_URL. Bookings are " +
        "being emailed to the shop but NOT saved, and the calendar cannot block " +
        "booked slots. Set DATABASE_URL.",
    );
    store = createMemoryStore();
  } else {
    store = createJsonFileStore();
  }

  console.log(`[store] using ${store.name}`);
  return store;
}
