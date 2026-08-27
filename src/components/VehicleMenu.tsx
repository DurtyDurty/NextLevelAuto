"use client";

import Link from "next/link";
import { SHOP } from "@data/shop";
import { BRANDS } from "@data/catalog";
import { VEHICLE_GROUPS, vehiclesInGroup } from "@data/vehicles";
import { useWorkOrder } from "@/components/WorkOrderProvider";

/**
 * The slide-in vehicle menu behind the top-left hamburger.
 *
 * Grouped Lexus F / Lexus F Sport / Parts store / Everything else, exactly as
 * the prototype had it. Each row is a real link, so it deep-links and the back
 * button works.
 */
export function VehicleMenu() {
  const { menuOpen, closeAll } = useWorkOrder();

  return (
    <>
      <div
        onClick={closeAll}
        aria-hidden
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-200 ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <nav
        aria-label="Choose your car"
        aria-hidden={!menuOpen}
        className={`fixed left-0 top-0 z-[31] h-full w-[min(340px,100%)] overflow-auto border-r
          border-line bg-ink py-4 transition-transform duration-drawer ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {VEHICLE_GROUPS.map((group) => (
          <div key={group}>
            <MenuHeading>{group === "Everything else" ? "Everything else" : group}</MenuHeading>
            {vehiclesInGroup(group).map((v) => (
              <MenuLink
                key={v.slug}
                href={`/vehicles/${v.slug}`}
                name={v.name}
                sub={v.menuEng}
                onNavigate={closeAll}
                tabbable={menuOpen}
              />
            ))}
            {group === "Lexus F Sport" && (
              <>
                <MenuHeading>Parts</MenuHeading>
                <MenuLink
                  href="/parts"
                  name="Parts store"
                  sub={BRANDS.join(" · ")}
                  onNavigate={closeAll}
                  tabbable={menuOpen}
                />
              </>
            )}
          </div>
        ))}

        <div className="px-5 py-4 text-[13px] text-muted">
          Mon–Fri 7am–5pm · Sat 7am–1pm
          <br />
          <a href={SHOP.phoneHref} className="underline">
            {SHOP.phone}
          </a>{" "}
          · in shop or mobile
        </div>
      </nav>
    </>
  );
}

function MenuHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mx-5 mb-1.5 mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
      {children}
    </h4>
  );
}

function MenuLink({
  href,
  name,
  sub,
  onNavigate,
  tabbable,
}: {
  href: string;
  name: string;
  sub: string;
  onNavigate: () => void;
  tabbable: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      tabIndex={tabbable ? undefined : -1}
      className="flex w-full items-center justify-between gap-3 border-t border-line px-5 py-3.5
        text-left transition-colors last:border-b hover:bg-panel"
    >
      <span>
        <span className="block font-display text-2xl font-extrabold uppercase leading-none">
          {name}
        </span>
        <span className="font-mono text-[11px] tracking-[0.06em] text-muted">{sub}</span>
      </span>
      <span aria-hidden className="text-xl text-brand">
        →
      </span>
    </Link>
  );
}
