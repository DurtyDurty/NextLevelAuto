import { promises as fs } from "node:fs";
import path from "node:path";
import type { Booking } from "@/lib/types";
import { SlotTakenError, type BookingStore } from "./types";

/**
 * Local development store: data/bookings.json.
 *
 * Keeps `npm run dev` working with zero configuration. Not suitable for
 * production — a JSON file is not safe across processes, and Vercel's
 * filesystem is read-only and ephemeral. Set DATABASE_URL and the Postgres
 * store takes over.
 */
export function createJsonFileStore(): BookingStore {
  const file = path.join(process.cwd(), "data", "bookings.json");

  /** Serializes writes within this process so two submits can't clobber. */
  let queue: Promise<unknown> = Promise.resolve();

  async function readAll(): Promise<Booking[]> {
    try {
      const raw = await fs.readFile(file, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Booking[]) : [];
    } catch (err: unknown) {
      // A missing or empty file is the normal cold-start case, not an error.
      if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return [];
      if (err instanceof SyntaxError) {
        console.error("[store] data/bookings.json is not valid JSON — treating as empty");
        return [];
      }
      throw err;
    }
  }

  async function writeAll(bookings: Booking[]): Promise<void> {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(bookings, null, 2) + "\n", "utf8");
  }

  /** Runs `fn` with no other write in flight. */
  function serialize<T>(fn: () => Promise<T>): Promise<T> {
    const task = queue.then(fn);
    queue = task.catch(() => {});
    return task;
  }

  return {
    name: "JSON file (data/bookings.json)",

    readAll,

    async insert(booking, slotCapacity) {
      await serialize(async () => {
        const all = await readAll();
        const taken = all.filter((b) => b.date === booking.date && b.time === booking.time).length;
        if (taken >= slotCapacity) throw new SlotTakenError();
        all.push(booking);
        await writeAll(all);
      });
    },

    async update(id, patch) {
      return serialize(async () => {
        const all = await readAll();
        const i = all.findIndex((b) => b.id === id);
        if (i === -1) return null;
        all[i] = { ...all[i], ...patch };
        await writeAll(all);
        return all[i];
      });
    },
  };
}
