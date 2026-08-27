import type { Vehicle, VehicleSlug } from "@/lib/types";
import { OTHER, V6, V8 } from "./services";

/**
 * The vehicle menu. Every service package and every part hangs off one of these
 * slugs, so bookings are sorted by platform from day one.
 *
 * Adding a vehicle: add an entry here and give it a `services`/`parts` set.
 * The hamburger menu, /vehicles/[slug] and the parts filter all render from it.
 */
export const VEHICLES: Vehicle[] = [
  {
    slug: "isf",
    name: "IS F",
    crumb: "Lexus F / IS F",
    eng: "2008–2014 · 5.0L 2UR-GSE V8 · 8AT",
    menuEng: "2008–2014 · 2UR-GSE",
    group: "Lexus F",
    modelOption: "IS F",
    blurb:
      "The car the shop is known for. Most IS Fs are past 100k now — these are the jobs that keep them right.",
    known: [
      "Valve cover gaskets",
      "Water pump",
      "Trans fluid at 60k",
      "Knock-sensor harness",
      "Rear diff",
    ],
    ...V8,
  },
  {
    slug: "rcf",
    name: "RC F",
    crumb: "Lexus F / RC F",
    eng: "2015– · 5.0L 2UR-GSE V8 · 8AT",
    menuEng: "2015– · 2UR-GSE",
    group: "Lexus F",
    modelOption: "RC F",
    blurb:
      "Refresh packages and full bolt-on installs. Owners drive in from Brooklyn to Maine for this one.",
    known: ["Trans fluid service", "Cooling refresh", "Headers + tune", "Brake upgrades"],
    ...V8,
  },
  {
    slug: "gsf",
    name: "GS F",
    crumb: "Lexus F / GS F",
    eng: "2016–2020 · 5.0L 2UR-GSE V8 · 8AT",
    menuEng: "2016–2020 · 2UR-GSE",
    group: "Lexus F",
    modelOption: "GS F",
    blurb: "Same heart as the RC F in a bigger body. Same packages, same parts.",
    known: ["Trans fluid service", "Cooling refresh", "Headers + tune"],
    ...V8,
  },
  {
    slug: "is500",
    name: "IS500",
    crumb: "Lexus F / IS500",
    eng: "2022– · 5.0L 2UR-GSE V8 · 8AT",
    menuEng: "2022– · 2UR-GSE",
    group: "Lexus F",
    modelOption: "IS500",
    blurb:
      "New enough to still be under warranty — we do the bolt-ons and the first services.",
    known: ["First trans service", "Intake + exhaust", "Headers + tune"],
    ...V8,
  },
  {
    slug: "lc500",
    name: "LC500",
    crumb: "Lexus F / LC500",
    eng: "2018– · 5.0L 2UR-GSE V8 · 10AT",
    menuEng: "2018– · 2UR-GSE",
    group: "Lexus F",
    modelOption: "LC500",
    blurb: "Maintenance and tasteful upgrades for the flagship.",
    known: ["Trans service", "Exhaust", "Detail & ceramic"],
    ...V8,
  },
  {
    slug: "fsport",
    name: "IS / GS / RC F Sport",
    crumb: "Lexus / F Sport",
    eng: "3.5L 2GR-FSE / 2GR-FKS V6",
    menuEng: "2GR-FSE · 2GR-FKS",
    group: "Lexus F Sport",
    modelOption: "IS 350 F Sport",
    blurb: "The everyday Lexus, done by someone who knows where they wear.",
    known: ["100k service", "Trans drain & fill", "Brakes", "Intake / exhaust"],
    ...V6,
  },
  {
    slug: "other",
    name: "Other makes",
    crumb: "Everything else",
    eng: "Ford ST/RS · Mercedes-AMG · BMW M · all makes and models",
    menuEng: "Ford ST/RS · AMG · BMW M · all makes",
    group: "Everything else",
    modelOption: "Other",
    blurb:
      "Not a Lexus? Still welcome. Maintenance, performance installs and detailing, quoted from your work order.",
    known: ["Focus ST / RS", "Mercedes-AMG", "BMW M", "Toyota / Scion", "All makes"],
    ...OTHER,
  },
];

export const VEHICLE_SLUGS = VEHICLES.map((v) => v.slug);

export function getVehicle(slug: string): Vehicle | undefined {
  return VEHICLES.find((v) => v.slug === slug);
}

/** Menu groups, in display order. */
export const VEHICLE_GROUPS: Vehicle["group"][] = [
  "Lexus F",
  "Lexus F Sport",
  "Everything else",
];

export function vehiclesInGroup(group: Vehicle["group"]): Vehicle[] {
  return VEHICLES.filter((v) => v.group === group);
}

/** Year options for the work order. */
export const YEAR_OPTIONS: string[] = (() => {
  const years: string[] = [];
  for (let y = 2026; y >= 2006; y--) years.push(String(y));
  return years;
})();

/** Model options for the work order dropdown. */
export const MODEL_OPTIONS = [
  "IS F",
  "RC F",
  "GS F",
  "IS500",
  "LC500",
  "IS 350 F Sport",
  "GS 350 F Sport",
  "RC 350 F Sport",
  "Focus ST",
  "Focus RS",
  "Mercedes-AMG",
  "BMW M",
  "Other",
];

/** The model dropdown value to preselect when booking from a vehicle page. */
export function defaultModelFor(slug: VehicleSlug | null): string {
  if (!slug) return "IS F";
  return getVehicle(slug)?.modelOption ?? "IS F";
}
