"use client";

import { useState } from "react";
import type { Part, ShipMode } from "@/lib/types";
import { money } from "@/lib/format";
import { BadgeRow } from "@/components/Badges";
import { useWorkOrder } from "@/components/WorkOrderProvider";

/**
 * One part. The Hold at shop / Ship to me choice is per-part and travels with
 * the line onto the work order — that's the whole "parts arrive first" promise,
 * so it has to be decided here rather than at checkout.
 */
export function PartCard({ part }: { part: Part }) {
  const { addPart } = useWorkOrder();
  const [mode, setMode] = useState<ShipMode>("shop");

  return (
    <article className="card">
      <div className="flex flex-wrap gap-1.5">
        <span className="badge">{part.b}</span>
        <BadgeRow badges={part.badges} />
      </div>

      <h3 className="card-title">{part.n}</h3>

      <div className="text-[13px] text-muted">{part.fit}</div>

      <div className="price">
        {part.quote ? "Quoted" : money(part.p)}
        <small>{part.tag}</small>
      </div>

      <p className="m-0 text-[13px] text-muted">
        <b className="font-semibold text-paper">Recommended with:</b> {part.with}
      </p>

      <div className="flex gap-2" role="group" aria-label="Where should this part go?">
        <button
          type="button"
          onClick={() => setMode("shop")}
          aria-pressed={mode === "shop"}
          className={`ghost flex-1 ${mode === "shop" ? "ghost-on" : ""}`}
        >
          Hold at shop
        </button>
        <button
          type="button"
          onClick={() => setMode("home")}
          aria-pressed={mode === "home"}
          className={`ghost flex-1 ${mode === "home" ? "ghost-on" : ""}`}
        >
          Ship to me
        </button>
      </div>

      <button
        type="button"
        className="cta mt-auto w-full py-3"
        onClick={() => addPart(part, mode)}
      >
        {part.quote ? "Add & request quote" : "Add to order"}
      </button>
    </article>
  );
}
