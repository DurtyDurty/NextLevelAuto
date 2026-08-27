"use client";

import { useEffect, useMemo, useState } from "react";
import { BRANDS, CATALOG, type BrandName } from "@data/catalog";
import { VEHICLES } from "@data/vehicles";
import type { VehicleSlug } from "@/lib/types";
import { PartCard } from "@/components/PartCard";

const STORAGE_KEY = "nla:last-vehicle";

/**
 * The parts store: pick by brand, and — the part that matters — pick by
 * vehicle, so nobody adds a hood that doesn't fit their car.
 *
 * The chosen vehicle is remembered in localStorage between visits.
 */
export function PartsBrowser() {
  const [brand, setBrand] = useState<BrandName | "all">("all");
  const [vehicle, setVehicle] = useState<VehicleSlug | "all">("all");

  // Restore the last vehicle after mount, so the server and client agree on the
  // first render and hydration doesn't complain.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VEHICLES.some((v) => v.slug === saved)) {
        setVehicle(saved as VehicleSlug);
      }
    } catch {
      // Private browsing or storage disabled — the filter just starts at "all".
    }
  }, []);

  useEffect(() => {
    try {
      if (vehicle === "all") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, vehicle);
    } catch {
      // Nothing to do; the filter still works for this session.
    }
  }, [vehicle]);

  const parts = useMemo(
    () =>
      CATALOG.filter(
        (p) =>
          (brand === "all" || p.b === brand) &&
          (vehicle === "all" || p.platforms.length === 0 || p.platforms.includes(vehicle)),
      ),
    [brand, vehicle],
  );

  const vehicleName =
    vehicle === "all" ? null : (VEHICLES.find((v) => v.slug === vehicle)?.name ?? null);

  return (
    <div>
      <div className="mb-6 space-y-3">
        <Filter label="Your vehicle">
          <FilterChip on={vehicle === "all"} onClick={() => setVehicle("all")}>
            All vehicles
          </FilterChip>
          {VEHICLES.map((v) => (
            <FilterChip key={v.slug} on={vehicle === v.slug} onClick={() => setVehicle(v.slug)}>
              {v.name}
            </FilterChip>
          ))}
        </Filter>

        <Filter label="Brand">
          <FilterChip on={brand === "all"} onClick={() => setBrand("all")}>
            All
          </FilterChip>
          {BRANDS.map((b) => (
            <FilterChip key={b} on={brand === b} onClick={() => setBrand(b)}>
              {b}
            </FilterChip>
          ))}
        </Filter>
      </div>

      {parts.length > 0 ? (
        <div className="grid-cards">
          {parts.map((p) => (
            <PartCard key={p.id} part={p} />
          ))}
        </div>
      ) : (
        <div className="card max-w-md">
          <h3 className="card-title">Nothing here yet</h3>
          <p className="m-0 text-sm text-muted">
            No {brand === "all" ? "" : `${brand} `}parts listed for{" "}
            {vehicleName ?? "that vehicle"} yet. Tell us what you're after on the work order and
            we'll source it — or bring your own and book the labor.
          </p>
          <button type="button" className="ghost mt-1 w-full" onClick={() => setBrand("all")}>
            Show every brand
          </button>
        </div>
      )}
    </div>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      {children}
    </div>
  );
}

function FilterChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`chip ${on ? "chip-on" : ""}`}>
      {children}
    </button>
  );
}
