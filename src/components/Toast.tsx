"use client";

import { useWorkOrder } from "@/components/WorkOrderProvider";

export function Toast() {
  const { toastMessage } = useWorkOrder();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-lg
        border border-line bg-panel px-4 py-2.5 text-sm transition-opacity duration-200 ${
          toastMessage ? "opacity-100" : "opacity-0"
        }`}
    >
      {toastMessage}
    </div>
  );
}
