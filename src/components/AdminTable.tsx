"use client";

import { useState } from "react";
import type { Booking } from "@/lib/types";
import { money, shortDate, slotLabelWithMeridiem } from "@/lib/format";

/** Bookings list with a "mark confirmed" toggle. */
export function AdminTable({ bookings }: { bookings: Booking[] }) {
  const [rows, setRows] = useState(bookings);
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(booking: Booking) {
    const next = booking.status === "confirmed" ? "pending" : "confirmed";
    setBusy(booking.id);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        setRows((rs) => rs.map((r) => (r.id === booking.id ? { ...r, status: next } : r)));
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            <Th>Work order</Th>
            <Th>When</Th>
            <Th>Vehicle</Th>
            <Th>Job</Th>
            <Th>Customer</Th>
            <Th>Parts</Th>
            <Th>Due today</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => {
            const held = b.parts.filter((p) => p.mode === "shop");
            return (
              <tr key={b.id} className="border-b border-line align-top">
                <Td>
                  <span className="font-mono">{b.id}</span>
                  {!b.notification.emailed && (
                    <span
                      className="badge mt-1 block w-fit"
                      title={b.notification.detail}
                    >
                      not emailed
                    </span>
                  )}
                </Td>
                <Td>
                  {shortDate(b.date)}
                  <br />
                  <span className="text-muted">{slotLabelWithMeridiem(b.time)}</span>
                  {b.loc === "mobile" && (
                    <span className="badge badge-rec ml-1 inline-block">mobile</span>
                  )}
                </Td>
                <Td>
                  {b.vehicle.year} {b.vehicle.model}
                  {b.vehicle.miles && <div className="text-muted">{b.vehicle.miles} mi</div>}
                </Td>
                <Td>
                  {b.services.length === 0 ? (
                    <span className="text-muted">parts only</span>
                  ) : (
                    b.services.map((s) => <div key={s.id}>{s.n}</div>)
                  )}
                </Td>
                <Td>
                  {b.customer.name}
                  <div className="text-muted">{b.customer.phone}</div>
                  {b.customer.city && <div className="text-muted">from {b.customer.city}</div>}
                </Td>
                <Td>
                  {b.parts.length === 0 ? (
                    <span className="text-muted">—</span>
                  ) : (
                    <>
                      {held.length > 0 && (
                        <div className="text-ok">{held.length} held at shop</div>
                      )}
                      {b.parts.length - held.length > 0 && (
                        <div className="text-muted">
                          {b.parts.length - held.length} shipped to customer
                        </div>
                      )}
                    </>
                  )}
                </Td>
                <Td>
                  {money(b.totals.dueToday)}
                  <div className="text-muted">
                    {b.depositStatus === "paid" ? "paid" : "not charged"}
                  </div>
                </Td>
                <Td>
                  <button
                    type="button"
                    onClick={() => toggle(b)}
                    disabled={busy === b.id}
                    className={`chip ${b.status === "confirmed" ? "chip-on text-ok" : ""}`}
                  >
                    {busy === b.id ? "…" : b.status === "confirmed" ? "✓ confirmed" : "mark confirmed"}
                  </button>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-2 py-2 font-medium">{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-2 py-3">{children}</td>;
}
