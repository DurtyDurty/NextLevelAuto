"use client";

import Link from "next/link";
import { useWorkOrder } from "@/components/WorkOrderProvider";

/** The three landing-page buttons. Two open panels, one is a real link. */
export function HomeCtas() {
  const { toggleMenu, openDrawer } = useWorkOrder();

  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      <button type="button" className="cta px-5 py-3" onClick={toggleMenu}>
        Choose your car
      </button>
      <button type="button" className="ghost px-5 py-3" onClick={openDrawer}>
        Book a service
      </button>
      <Link href="/parts" className="ghost px-5 py-3 no-underline">
        Parts store
      </Link>
    </div>
  );
}
