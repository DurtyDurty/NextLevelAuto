"use client";

import { useMemo, useState } from "react";
import type { ServicePackage, VehicleSlug } from "@/lib/types";
import { money } from "@/lib/format";
import { useWorkOrder } from "@/components/WorkOrderProvider";

/**
 * A tile the customer builds a visit out of: tick what's needed, see it add
 * up, send the lot to the work order in one go.
 *
 * Used twice on a vehicle page — once for à la carte maintenance ("Service
 * package") and once for labor-only work ("Installs"). Same component, two
 * lists, because they behave identically; only the copy differs.
 *
 * Selection is local until the customer commits. Ticking a box shouldn't
 * reach across the page and pop the drawer open — they're still deciding.
 */
export function ServiceMenuCard({
  title,
  blurb,
  items,
  vehicleSlug,
  ctaLabel = "Add to work order",
}: {
  title: string;
  blurb: string;
  items: ServicePackage[];
  vehicleSlug: VehicleSlug;
  ctaLabel?: string;
}) {
  const { addServices, state } = useWorkOrder();
  const [picked, setPicked] = useState<string[]>([]);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const chosen = useMemo(
    () => items.filter((i) => picked.includes(i.id)),
    [items, picked],
  );

  // Quoted jobs have no price to add, so the running total would understate
  // the visit. Count them separately and say so rather than showing a number
  // that quietly excludes them.
  const priced = chosen.filter((c) => !c.quote);
  const quotedCount = chosen.length - priced.length;
  const subtotal = priced.reduce((sum, c) => sum + c.p, 0);
  const deposit = chosen.reduce((sum, c) => sum + c.d, 0);

  const onOrder = new Set(state.services.map((s) => s.id));

  return (
    <article className="card">
      <h3 className="card-title">{title}</h3>
      <p className="mb-3 text-[13px] leading-snug text-muted">{blurb}</p>

      <ul className="m-0 mb-3 list-none p-0">
        {items.map((item) => {
          const already = onOrder.has(item.id);
          const checked = already || picked.includes(item.id);

          return (
            <li key={item.id} className="border-t border-dashed border-line first:border-t-0">
              <label
                className={`flex cursor-pointer items-start gap-3 py-2.5 ${
                  already ? "cursor-default opacity-60" : ""
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 flex-none accent-paper"
                  checked={checked}
                  disabled={already}
                  onChange={() => toggle(item.id)}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-paper">{item.n}</span>
                    <span className="font-mono text-[13px] text-muted">
                      {item.quote ? "quoted" : money(item.p)}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[12px] text-muted">
                    {already ? "already on your work order" : item.t}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="lines mt-auto">
        <div className="line">
          <span className="text-muted">
            {chosen.length === 0
              ? "Nothing selected yet"
              : `${chosen.length} selected${quotedCount ? ` · ${quotedCount} quoted` : ""}`}
          </span>
          <span className="font-mono">{money(subtotal)}</span>
        </div>
        {deposit > 0 && (
          <div className="line">
            <span className="text-muted">Deposit</span>
            <span className="font-mono">{money(deposit)}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        className="cta w-full py-3"
        disabled={chosen.length === 0}
        onClick={() => {
          addServices(chosen, vehicleSlug);
          setPicked([]);
        }}
      >
        {ctaLabel}
      </button>

      {quotedCount > 0 && (
        <p className="note mt-2">
          Quoted work isn&rsquo;t in the total — the deposit holds your date and the shop calls
          with the real number.
        </p>
      )}
    </article>
  );
}
