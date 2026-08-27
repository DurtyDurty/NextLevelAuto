import type { Metadata } from "next";
import { readBookings } from "@/lib/bookings";
import { AdminTable } from "@/components/AdminTable";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bookings",
  robots: { index: false, follow: false },
};

/**
 * The shop's view of what's booked.
 *
 * No auth — it's an obscure route on a prototype. That is a real gap, not an
 * oversight: put this behind a login before the site is public.
 */
export default async function AdminPage() {
  const bookings = await readBookings();
  const sorted = [...bookings].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
  );

  return (
    <section className="py-11">
      <div className="wrap">
        <p className="eyebrow">Shop only · not linked from anywhere</p>
        <h1 className="h2">Bookings</h1>
        <p className="sub">
          Everything in <code className="font-mono text-paper">data/bookings.json</code>, soonest
          first. No login on this page yet.
        </p>

        {sorted.length === 0 ? (
          <p className="text-muted">No bookings yet.</p>
        ) : (
          <AdminTable bookings={sorted} />
        )}
      </div>
    </section>
  );
}
