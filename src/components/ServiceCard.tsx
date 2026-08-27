"use client";

import type { ServicePackage, VehicleSlug } from "@/lib/types";
import { money } from "@/lib/format";
import { priceLabel } from "@/lib/workOrder";
import { BadgeRow } from "@/components/Badges";
import { useWorkOrder } from "@/components/WorkOrderProvider";

/**
 * One service package. Clicking the button drops it on the work order and
 * opens the drawer — the customer never leaves the page they were reading.
 */
export function ServiceCard({
  service,
  vehicleSlug,
}: {
  service: ServicePackage;
  vehicleSlug: VehicleSlug;
}) {
  const { pickService } = useWorkOrder();

  const buttonLabel = service.labor
    ? "Book this install"
    : service.quote
      ? "Request quote & hold date"
      : "Book this package";

  const priceFootnote = service.quote
    ? "deposit holds the date"
    : service.labor
      ? "sample · labor"
      : "sample · parts + labor";

  return (
    <article className="card">
      <BadgeRow badges={service.badges} />
      <h3 className="card-title">{service.n}</h3>

      <VideoSlot url={service.videoUrl} title={service.n} />

      <ul className="inc">
        {service.inc.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="flex justify-between text-[13px] text-muted">
        <span>{service.t}</span>
        <span>Deposit {money(service.d)}</span>
      </div>

      <div className="price">
        {priceLabel(service)}
        <small>{priceFootnote}</small>
      </div>

      <button
        type="button"
        className="cta mt-auto w-full py-3"
        onClick={() => pickService(service, vehicleSlug)}
      >
        {buttonLabel}
      </button>
    </article>
  );
}

/**
 * The "Otis explains this service" slot. Give a package a `videoUrl` in
 * /data/services.ts and the dashed placeholder becomes a real player.
 */
export function VideoSlot({ url, title }: { url?: string; title: string }) {
  if (url) {
    return (
      <div className="aspect-video overflow-hidden rounded-lg border border-line">
        <iframe
          src={url}
          title={`${title} — Otis explains this service`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  }

  return (
    <div className="video-slot">
      <span className="font-mono text-[11px] tracking-[0.08em]">▶ OTIS EXPLAINS THIS SERVICE</span>
    </div>
  );
}
