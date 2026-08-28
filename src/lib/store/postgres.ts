import postgres from "postgres";
import type { Booking } from "@/lib/types";
import { SlotTakenError, type BookingStore } from "./types";

/**
 * Production store: Postgres over the connection string in DATABASE_URL.
 *
 * The driver is postgres.js, which speaks the ordinary Postgres wire protocol,
 * so any provider works: Supabase, Neon, Vercel Postgres, RDS, a container on
 * a laptop. (It replaced @neondatabase/serverless, which talks HTTP to Neon's
 * own endpoint and therefore only ever worked against Neon.)
 *
 * Shape: one row per booking. `date`, `time` and `status` are real columns so
 * the calendar can ask "how many cars are already arriving at 7:00 on the 14th"
 * without deserializing everything; the full Booking is kept as JSONB so the
 * TypeScript type stays the single source of truth and adding a field to a
 * booking never needs a migration.
 */
export function createPostgresStore(connectionString: string): BookingStore {
  const sql = postgres(connectionString, {
    // Every serverless invocation is its own process, so one connection each is
    // what we want — pooling is the pooler's job, not ours. Without this cap a
    // traffic spike opens a connection per lambda and exhausts the database.
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,

    // Supabase's transaction pooler (port 6543) hands a different backend to
    // each statement, so a prepared statement from one is gone by the next.
    // Disabling them costs a little planning time and works on every provider.
    prepare: false,

    ssl: sslModeFor(connectionString),
  });

  /**
   * Creates the table on first use. Idempotent, so there's no separate migrate
   * step to forget — the first booking after a fresh deploy sets it up.
   */
  let schemaReady: Promise<void> | null = null;
  function ensureSchema(): Promise<void> {
    schemaReady ??= (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS bookings (
          id          TEXT PRIMARY KEY,
          created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
          date        DATE        NOT NULL,
          time        TEXT        NOT NULL,
          status      TEXT        NOT NULL DEFAULT 'pending',
          data        JSONB       NOT NULL
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS bookings_date_time_idx ON bookings (date, time)`;
    })().catch((err) => {
      // Don't cache a failed attempt — the next request should retry.
      schemaReady = null;
      throw err;
    });
    return schemaReady;
  }

  /** Rows carry the whole Booking in `data`; status lives in both places. */
  function toBooking(row: Record<string, unknown>): Booking {
    const data = row.data as Booking;
    return { ...data, status: row.status as Booking["status"] };
  }

  return {
    name: "Postgres (DATABASE_URL)",

    async readAll() {
      await ensureSchema();
      // Prototype scale. If this ever gets big, availability only needs the
      // booking window — add `WHERE date BETWEEN $1 AND $2` and pass it through.
      const rows = await sql`SELECT status, data FROM bookings ORDER BY date, time`;
      return rows.map((r) => toBooking(r as Record<string, unknown>));
    },

    async insert(booking, slotCapacity) {
      await ensureSchema();

      // The capacity test and the insert are one statement, so two customers
      // racing for the last 7:00 can't both win.
      const inserted = await sql`
        INSERT INTO bookings (id, created_at, date, time, status, data)
        SELECT ${booking.id},
               ${booking.createdAt}::timestamptz,
               ${booking.date}::date,
               ${booking.time},
               ${booking.status},
               ${JSON.stringify(booking)}::jsonb
        WHERE (
          SELECT COUNT(*) FROM bookings
          WHERE date = ${booking.date}::date AND time = ${booking.time}
        ) < ${slotCapacity}
        RETURNING id
      `;

      if (inserted.length === 0) throw new SlotTakenError();
    },

    async update(id, patch) {
      await ensureSchema();

      const rows = await sql`
        UPDATE bookings
        SET data   = data || ${JSON.stringify(patch)}::jsonb,
            status = COALESCE(${patch.status ?? null}, status)
        WHERE id = ${id}
        RETURNING status, data
      `;

      if (rows.length === 0) return null;
      return toBooking(rows[0] as Record<string, unknown>);
    },
  };
}

/**
 * Hosted Postgres requires TLS; a local one usually has none. "require" means
 * encrypt but don't verify the certificate chain — the right setting for
 * Supabase's pooler, whose certificate is signed for a shared hostname.
 * An explicit sslmode in the URL always wins.
 */
function sslModeFor(connectionString: string): "require" | false | undefined {
  if (/[?&]sslmode=/.test(connectionString)) return undefined;
  const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(connectionString);
  return isLocal ? false : "require";
}
