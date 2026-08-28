import { SHOP } from "@data/shop";
import type { Booking, BookingTotals, WorkOrderState } from "@/lib/types";
import { longDate, money, slotLabelWithMeridiem } from "@/lib/format";

/**
 * The one place money is calculated. The drawer renders from it, the API
 * recalculates with it on submit, and the email prints it — so what the
 * customer saw and what the shop receives can't drift.
 */
export function calcTotals(
  state: Pick<WorkOrderState, "services" | "parts" | "loc">,
): BookingTotals {
  // Quoted jobs carry p: 0, so they add nothing to the estimate — their deposit
  // still holds the date, and the shop fills in the real number.
  const servicePrice = state.services.reduce((sum, s) => sum + s.p, 0);
  const partsTotal = state.parts.reduce((sum, p) => sum + p.p, 0);
  // Mobile is one fee for the visit, not per job, and only when there's actual
  // labor to come out for.
  const mobileFee = state.loc === "mobile" && state.services.length > 0 ? SHOP.mobileFee : 0;
  const deposit = state.services.reduce((sum, s) => sum + s.d, 0);

  return {
    servicePrice,
    partsTotal,
    mobileFee,
    estimatedTotal: servicePrice + partsTotal + mobileFee,
    deposit,
    dueToday: deposit + partsTotal,
  };
}

/** Price cell text: "Quoted", "from $600", "$895". */
export function priceLabel(p: {
  p: number;
  quote?: boolean;
  from?: boolean;
}): string {
  if (p.quote) return "Quoted";
  return (p.from ? "from " : "") + money(p.p);
}

/**
 * "NLA-48210 · 2019 RC F · Major refresh" — the calendar invite title.
 *
 * A visit can carry several jobs, but a calendar entry has to stay readable at
 * a glance in a week view, so it names the first and counts the rest. The full
 * list is in the invite description.
 */
export function workOrderTitle(b: Booking): string {
  const vehicle = [b.vehicle.year, b.vehicle.model].filter(Boolean).join(" ");
  const [first, ...rest] = b.services;
  const service = !first
    ? "Parts order"
    : rest.length > 0
      ? `${first.n} +${rest.length}`
      : first.n;
  return `${b.id} · ${vehicle} · ${service}`;
}

/** Plain-text work order. Goes in the email body and the invite description. */
export function workOrderText(b: Booking): string {
  const L: string[] = [];
  const line = (k: string, v: string) => L.push(`${k.padEnd(16)}${v}`);

  L.push(`WORK ORDER ${b.id}`);
  L.push("=".repeat(52));
  L.push("");
  line("When", `${longDate(b.date)} at ${slotLabelWithMeridiem(b.time)}`);
  line("Where", b.loc === "mobile" ? "MOBILE — go to the customer" : "In shop");
  line("Vehicle", [b.vehicle.year, b.vehicle.model].filter(Boolean).join(" ") || "—");
  if (b.vehicle.miles) line("Mileage", b.vehicle.miles);
  L.push("");

  L.push("CUSTOMER");
  L.push("-".repeat(52));
  line("Name", b.customer.name || "—");
  line("Phone", b.customer.phone || "—");
  line("Email", b.customer.email || "—");
  if (b.customer.city) line("Driving from", b.customer.city);
  if (b.loc === "mobile" && b.customer.serviceAddress) {
    line("Service address", b.customer.serviceAddress);
  }
  L.push("");

  L.push("LINE ITEMS");
  L.push("-".repeat(52));
  if (b.services.length) {
    for (const s of b.services) {
      L.push(
        `  ${s.n}${s.t ? ` · ${s.t}` : ""}`.padEnd(40) +
          (s.quote ? "quoted" : money(s.p)).padStart(12),
      );
    }
    if (b.loc === "mobile") L.push("  (mobile — go to the customer)");
  } else {
    L.push("  (no service selected — parts only)");
  }
  for (const p of b.parts) {
    const where = p.mode === "shop" ? "HOLD AT SHOP" : "ships to customer";
    L.push(
      `  ${p.n} · ${where}`.padEnd(40) +
        (p.quote ? "quoted" : money(p.p)).padStart(12),
    );
  }
  if (b.totals.mobileFee) {
    L.push("  Mobile service".padEnd(40) + money(b.totals.mobileFee).padStart(12));
  }
  L.push("-".repeat(52));
  L.push("  Estimated total".padEnd(40) + money(b.totals.estimatedTotal).padStart(12));
  // Now that a visit can mix priced and quoted jobs, say so — otherwise the
  // estimate reads as the whole bill when it isn't.
  if (b.services.some((s) => s.quote) || b.parts.some((p) => p.quote)) {
    L.push("  ^ quoted items above are NOT in that number — call with the real price.");
  }
  L.push("  Due today (deposit + parts)".padEnd(40) + money(b.totals.dueToday).padStart(12));
  L.push(
    `  Payment status`.padEnd(40) +
      (b.depositStatus === "paid" ? "PAID" : "NOT CHARGED (MVP)").padStart(12),
  );
  L.push("");

  const held = b.parts.filter((p) => p.mode === "shop");
  if (held.length) {
    L.push(`PARTS TO EXPECT AT THE SHOP (${held.length})`);
    L.push("-".repeat(52));
    for (const p of held) L.push(`  · ${p.n}`);
    L.push(`  Must land by ${SHOP.partsLeadDays} business days before the appointment.`);
    L.push("");
  }

  if (b.notes) {
    L.push("CUSTOMER NOTES");
    L.push("-".repeat(52));
    L.push("  " + b.notes);
    L.push("");
  }

  L.push(`Booked ${new Date(b.createdAt).toLocaleString("en-US")} via nextlevelauto (MVP).`);
  return L.join("\n");
}

/** Same content, as HTML, for mail clients that prefer it. */
export function workOrderHtml(b: Booking): string {
  const esc = (s: string) =>
    s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] as string);
  return `<pre style="font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap">${esc(
    workOrderText(b),
  )}</pre>`;
}
