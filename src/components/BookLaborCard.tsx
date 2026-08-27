"use client";

import { useWorkOrder } from "@/components/WorkOrderProvider";

/**
 * Shown on the Other-makes page, where there's no parts catalog yet.
 * "Bring what you've got" is the whole point — nobody gets turned away.
 */
export function BookLaborCard() {
  const { openDrawer } = useWorkOrder();

  return (
    <article className="card">
      <h3 className="card-title">Bring what you&rsquo;ve got</h3>
      <p className="m-0 text-[13px] text-muted">
        Parts catalog for other makes comes later. Book the labor and tell us what you&rsquo;re
        installing — it&rsquo;ll be checked on arrival.
      </p>
      <button type="button" className="cta mt-auto w-full py-3" onClick={openDrawer}>
        Book labor
      </button>
    </article>
  );
}
