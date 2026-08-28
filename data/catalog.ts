import type { Part } from "@/lib/types";

/**
 * The parts store. Only brands that come through the shop and hold up.
 *
 * SAMPLE CATALOG. Product names and prices are placeholders until dealer
 * pricing is loaded — the store carries that footnote until they're real.
 *
 * `platforms` drives the vehicle filter. An empty array means the part shows
 * for every vehicle.
 */

export const BRANDS = [
  "Suckerpunch",
  "ZenCarbonFiber",
  "PPE",
  "JDM Culture",
] as const;

export type BrandName = (typeof BRANDS)[number];

export const CATALOG: Part[] = [
  {
    id: "sp-2ur-upgrade",
    b: "Suckerpunch",
    n: "2UR-GSE performance upgrade",
    p: 0,
    tag: "quoted",
    badges: ["tested", "Performance pick"],
    fit: "IS F · RC F · GS F · IS500 · LC500",
    with: "a tune, fresh plugs — 2UR-specialist parts, RC F focused",
    quote: true,
    platforms: ["isf", "rcf", "gsf", "is500", "lc500"],
  },
  {
    id: "sp-2ur-boltons",
    b: "Suckerpunch",
    n: "2UR-GSE bolt-on kit",
    p: 0,
    tag: "quoted",
    badges: ["tested"],
    fit: "IS F · RC F · GS F",
    with: "header install, intake",
    quote: true,
    platforms: ["isf", "rcf", "gsf"],
  },
  {
    id: "sp-2ur-track",
    b: "Suckerpunch",
    n: "2UR-GSE track part",
    p: 0,
    tag: "quoted",
    badges: ["Track recommendation"],
    fit: "RC F · GS F",
    with: "brake pad & fluid kit",
    quote: true,
    platforms: ["rcf", "gsf"],
  },
  {
    id: "zcf-steering-wheel",
    b: "ZenCarbonFiber",
    n: "Custom carbon steering wheel",
    p: 0,
    tag: "in stock",
    badges: ["rec"],
    fit: "IS · RC · GS · LC (F and F Sport)",
    with: "interior trim set — flat bottom, 12 o'clock stripe, hand-laid 3K carbon",
    quote: true,
    platforms: ["isf", "rcf", "gsf", "is500", "lc500", "fsport"],
  },
  {
    id: "zcf-interior-trim",
    b: "ZenCarbonFiber",
    n: "Carbon interior trim",
    p: 0,
    tag: "quoted",
    badges: [],
    fit: "By platform",
    with: "steering wheel",
    quote: true,
    platforms: ["isf", "rcf", "gsf", "is500", "lc500", "fsport"],
  },
  {
    id: "zcf-exterior-piece",
    b: "ZenCarbonFiber",
    n: "Carbon exterior piece",
    p: 0,
    tag: "quoted",
    badges: [],
    fit: "By platform",
    with: "detail & ceramic",
    quote: true,
    platforms: ["isf", "rcf", "gsf", "is500", "lc500", "fsport"],
  },
  {
    id: "ppe-headers",
    b: "PPE",
    n: "PPE Long-tube headers",
    // Priced per vehicle — the shop quotes it rather than listing one number.
    p: 0,
    tag: "quoted",
    badges: ["tested", "Performance pick"],
    fit: "IS F · RC F · GS F · IS500",
    with: "exhaust gaskets, header hardware kit, plugs, a tune",
    quote: true,
    platforms: ["isf", "rcf", "gsf", "is500"],
  },
  {
    id: "ppe-exhaust",
    b: "PPE",
    n: "PPE exhaust component",
    p: 0,
    tag: "quoted",
    badges: ["tested"],
    fit: "2UR-GSE",
    with: "header install",
    quote: true,
    platforms: ["isf", "rcf", "gsf", "is500", "lc500"],
  },
  {
    id: "jdm-carbon-hood",
    b: "JDM Culture",
    n: "True dry carbon hood",
    p: 0,
    tag: "quoted",
    badges: ["Lead time 4–5 wks"],
    fit: "IS 2006–2012 · 2013–2020",
    with: "carbon fenders",
    quote: true,
    platforms: ["isf", "fsport"],
  },
  {
    id: "jdm-carbon-fenders",
    b: "JDM Culture",
    n: "Vented carbon fenders",
    p: 0,
    tag: "quoted",
    badges: ["Lead time 4–5 wks"],
    fit: "IS · GS",
    with: "dry carbon hood",
    quote: true,
    platforms: ["isf", "gsf", "fsport"],
  },
  {
    id: "jdm-rgb-door-trim",
    b: "JDM Culture",
    n: "RGB ambient door trim",
    p: 0,
    tag: "quoted",
    badges: ["New"],
    fit: "IS 2013–2025",
    with: "interior install (labor)",
    quote: true,
    platforms: ["is500", "fsport"],
  },
  {
    id: "jdm-2is-4is",
    b: "JDM Culture",
    n: "2IS → 4IS conversion kit",
    p: 0,
    tag: "quoted",
    badges: [],
    fit: "IS 2006–2012",
    with: "body/paint quote",
    quote: true,
    platforms: ["isf", "fsport"],
  },
];

export function partsForBrand(brand: BrandName | "all"): Part[] {
  return brand === "all" ? CATALOG : CATALOG.filter((p) => p.b === brand);
}
