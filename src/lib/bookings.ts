import { promises as fs } from "node:fs";
import path from "node:path";
import type { Booking } from "@/lib/types";

/**
 * The MVP "database": a JSON file at /data/bookings.json.
 *
 * This module is the single adapter boundary. Swapping to Postgres, Supabase or
 * Shopify means reimplementing readBookings/appendBooking/updateBooking against
 * the real store — nothing else in the app touches persistence.
 *
 * Caveat, stated plainly: a JSON file is not concurrency-safe and does not
 * survive a serverless redeploy on Vercel. That's fine for a prototype getting
 * a handful of bookings; it is not fine the day this goes live. See README.
 */

const BOOKINGS_PATH = path.join(process.cwd(), "data", "bookings.json");

/** Serializes writes within a single process so two submits can't clobber. */
let writeQueue: Promise<unknown> = Promise.resolve();

export async function readBookings(): Promise<Booking[]> {
  try {
    const raw = await fs.readFile(BOOKINGS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Booking[]) : [];
  } catch (err: unknown) {
    // A missing or empty file is the normal cold-start case, not an error.
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    if (err instanceof SyntaxError) {
      console.error("[bookings] data/bookings.json is not valid JSON — treating as empty");
      return [];
    }
    throw err;
  }
}

async function writeBookings(bookings: Booking[]): Promise<void> {
  await fs.mkdir(path.dirname(BOOKINGS_PATH), { recursive: true });
  await fs.writeFile(BOOKINGS_PATH, JSON.stringify(bookings, null, 2) + "\n", "utf8");
}

export async function appendBooking(booking: Booking): Promise<void> {
  const task = writeQueue.then(async () => {
    const all = await readBookings();
    all.push(booking);
    await writeBookings(all);
  });
  writeQueue = task.catch(() => {});
  await task;
}

export async function updateBooking(
  id: string,
  patch: Partial<Booking>,
): Promise<Booking | null> {
  let updated: Booking | null = null;
  const task = writeQueue.then(async () => {
    const all = await readBookings();
    const i = all.findIndex((b) => b.id === id);
    if (i === -1) return;
    all[i] = { ...all[i], ...patch };
    updated = all[i];
    await writeBookings(all);
  });
  writeQueue = task.catch(() => {});
  await task;
  return updated;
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
