import type { Part, ServicePackage } from "@/lib/types";

/**
 * What the shop sells, grouped by platform, in three lists:
 *
 *   services  Bundles. One click books the whole thing — "Major refresh".
 *   menu      À la carte maintenance, ticked from the "Service package" tile.
 *             Trans fluid, oil, gaskets, valley plate. A customer combines
 *             these for one visit instead of taking a prepackaged bundle.
 *   installs  Labor only, ticked from the "Installs" tile. Brakes through
 *             performance and cosmetic. Customer supplies the part or buys it
 *             from the parts store.
 *
 * SAMPLE PRICING. Every price, deposit and time estimate here is a placeholder.
 * Otis: these are the numbers to correct first — the site carries a "sample
 * pricing" footnote until they're real. The menu and installs lists in
 * particular were drafted from the jobs you described, not from your price
 * sheet, so read them before anyone sees them.
 *
 * `videoUrl` is empty on every package. Drop a Vimeo/YouTube embed URL in and
 * the dashed "Otis explains this service" slot becomes a real player.
 */

/** Shared 2UR-GSE offerings: IS F, RC F, GS F, IS500, LC500. */
export const V8: {
  services: ServicePackage[];
  menu: ServicePackage[];
  installs: ServicePackage[];
  parts: Part[];
} = {
  services: [
    {
      id: "v8-major-refresh",
      n: "Major refresh",
      p: 895,
      d: 150,
      badges: ["rec", "Most booked"],
      t: "~4–5 hrs · same day",
      inc: [
        "Transmission fluid exchange — Amsoil, filter & gasket set",
        "Differential fluid",
        "Engine oil & filter",
        "Brake fluid flush",
        "Full inspection with photo report",
      ],
      videoUrl: "",
    },
    {
      id: "v8-cooling-refresh",
      n: "Cooling system refresh",
      p: 1150,
      d: 200,
      badges: ["rec", "100k+ miles"],
      t: "~5 hrs",
      inc: [
        "Water pump & thermostat",
        "Radiator hoses & clamps",
        "Serpentine belt & tensioner",
        "Toyota coolant, system bled",
      ],
      videoUrl: "",
    },
    {
      id: "v8-detail-ceramic",
      n: "Detail & ceramic",
      p: 600,
      d: 100,
      badges: ["Mobile available"],
      t: "~1 day",
      inc: ["Paint correction", "Ceramic coating", "Interior deep clean"],
      from: true,
      videoUrl: "",
    },
  ],

  menu: [
    {
      id: "v8-trans-service",
      n: "Transmission service",
      p: 425,
      d: 100,
      badges: ["rec"],
      t: "~2 hrs",
      inc: [
        "Drain & fill or full exchange",
        "Pan gasket, filter, drain plug washer",
        "Amsoil ATF",
        "Temperature-correct level set",
      ],
      videoUrl: "",
    },
    {
      id: "v8-oil-service",
      n: "Engine oil & filter",
      p: 165,
      d: 50,
      badges: ["rec"],
      t: "~45 min",
      inc: ["Full synthetic", "OE filter & drain washer", "Level and leak check"],
      videoUrl: "",
    },
    {
      id: "v8-diff-fluid",
      n: "Differential fluid",
      p: 145,
      d: 50,
      badges: [],
      t: "~45 min",
      inc: ["Rear diff drain & fill", "Fill plug and washer", "Leak check"],
      videoUrl: "",
    },
    {
      id: "v8-brake-fluid",
      n: "Brake fluid flush",
      p: 140,
      d: 50,
      badges: [],
      t: "~1 hr",
      inc: ["Full bleed, all four corners", "DOT4", "Pedal feel checked on a test drive"],
      videoUrl: "",
    },
    {
      id: "v8-spark-plugs",
      n: "Spark plugs",
      p: 495,
      d: 100,
      badges: ["100k+ miles"],
      t: "~3 hrs",
      inc: ["Eight plugs, gapped", "Coil boots inspected", "Intake reseal as needed"],
      videoUrl: "",
    },
    {
      id: "v8-valve-cover-gaskets",
      n: "Valve cover gaskets",
      p: 795,
      d: 200,
      badges: ["rec"],
      t: "~5 hrs",
      inc: [
        "Both banks, OE gaskets",
        "Spark plug tube seals",
        "Cam cover hardware inspected",
        "Cleaned and leak-checked",
      ],
      videoUrl: "",
    },
    {
      id: "v8-valley-plate",
      n: "Valley plate & gaskets",
      p: 0,
      d: 300,
      badges: ["tested"],
      t: "quoted · ~1 day",
      inc: [
        "Valley plate reseal — the 2UR job that soaks the V",
        "Water pump and coolant crossover gaskets while it's open",
        "Knock sensor harness inspected, replaced if it's brittle",
        "Quoted per car — how far it goes depends on what's found",
      ],
      quote: true,
      videoUrl: "",
    },
  ],

  installs: [
    {
      id: "v8-brake-install",
      n: "Brake install",
      p: 285,
      d: 75,
      labor: true,
      badges: ["Labor only"],
      t: "~2 hrs",
      inc: [
        "Pads and rotors, front or rear",
        "Customer-supplied or bought here",
        "Hardware cleaned, bed-in test drive",
      ],
      videoUrl: "",
    },
    {
      id: "v8-header-install",
      n: "Header install",
      p: 650,
      d: 200,
      labor: true,
      badges: ["Labor only", "tested"],
      t: "~6 hrs",
      inc: [
        "Bring headers or buy below — held at the shop",
        "Gaskets & hardware checked before you arrive",
        "O2 relocation as needed",
        "Leak check & test drive",
      ],
      videoUrl: "",
    },
    {
      id: "v8-exhaust-intake-install",
      n: "Exhaust / intake install",
      p: 225,
      d: 75,
      labor: true,
      badges: ["Labor only"],
      t: "~2 hrs",
      inc: [
        "Cat-back, axle-back or intake",
        "Customer-supplied or purchased here",
        "Fitment verified on arrival",
      ],
      videoUrl: "",
    },
    {
      id: "v8-suspension-install",
      n: "Suspension install",
      p: 495,
      d: 150,
      labor: true,
      badges: ["Labor only"],
      t: "~4 hrs",
      inc: [
        "Coilovers, lowering springs or shocks",
        "Ride height set to your spec",
        "Alignment recommended after — not included",
      ],
      videoUrl: "",
    },
    {
      id: "v8-cosmetic-install",
      n: "Cosmetic & trim install",
      p: 0,
      d: 100,
      labor: true,
      badges: ["Labor only"],
      t: "quoted",
      inc: [
        "Carbon lips, spoilers, diffusers, splitters",
        "Badges, grilles, interior trim",
        "Quoted from photos — send them with your notes",
      ],
      quote: true,
      videoUrl: "",
    },
  ],

  parts: [
    {
      id: "v8-ppe-headers",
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
      id: "v8-suckerpunch-upgrade",
      b: "Suckerpunch",
      n: "Suckerpunch 2UR-GSE upgrade",
      p: 0,
      tag: "quoted",
      badges: ["tested", "Performance pick"],
      fit: "IS F · RC F · GS F · IS500",
      with: "a tune, fresh plugs — pick the exact part from the Suckerpunch catalog",
      quote: true,
      platforms: ["isf", "rcf", "gsf", "is500"],
    },
    {
      id: "v8-header-install-kit",
      b: "NLA kit",
      n: "Header install kit",
      p: 89,
      tag: "kit",
      badges: ["rec", "Best value"],
      fit: "Gaskets · hardware · O2 extensions",
      with: "the parts that get reused and shouldn't — add it and the install never stalls",
      platforms: ["isf", "rcf", "gsf", "is500", "lc500"],
    },
    {
      id: "v8-brake-kit",
      b: "NLA kit",
      n: "Brake pad & fluid kit",
      p: 389,
      tag: "kit",
      badges: ["rec"],
      fit: "Street / track pads · DOT4",
      with: "brake service, rotor inspection",
      platforms: ["isf", "rcf", "gsf", "is500", "lc500"],
    },
  ],
};

/** F Sport V6: IS / GS / RC 350. */
export const V6: {
  services: ServicePackage[];
  menu: ServicePackage[];
  installs: ServicePackage[];
  parts: Part[];
} = {
  services: [
    {
      id: "v6-100k-service",
      n: "100k service",
      p: 695,
      d: 150,
      badges: ["rec"],
      t: "~4 hrs",
      inc: [
        "Engine oil & filter",
        "Transmission drain & fill",
        "Spark plugs",
        "Brake fluid flush",
        "Full inspection",
      ],
      videoUrl: "",
    },
    {
      id: "v6-detail-ceramic",
      n: "Detail & ceramic",
      p: 600,
      d: 100,
      badges: ["Mobile available"],
      t: "~1 day",
      inc: ["Paint correction", "Ceramic coating", "Interior deep clean"],
      from: true,
      videoUrl: "",
    },
  ],

  menu: [
    {
      id: "v6-trans-service",
      n: "Transmission service",
      p: 395,
      d: 100,
      badges: ["rec"],
      t: "~2 hrs",
      inc: ["Drain & fill", "Pan gasket, filter", "Temperature-correct level set"],
      videoUrl: "",
    },
    {
      id: "v6-oil-service",
      n: "Engine oil & filter",
      p: 145,
      d: 50,
      badges: ["rec"],
      t: "~45 min",
      inc: ["Full synthetic", "OE filter & drain washer", "Level and leak check"],
      videoUrl: "",
    },
    {
      id: "v6-brake-service",
      n: "Brake service",
      p: 520,
      d: 100,
      badges: ["rec"],
      t: "~2 hrs",
      inc: ["Pads & rotors (parts + labor)", "Fluid flush", "Bed-in test drive"],
      videoUrl: "",
    },
    {
      id: "v6-brake-fluid",
      n: "Brake fluid flush",
      p: 130,
      d: 50,
      badges: [],
      t: "~1 hr",
      inc: ["Full bleed, all four corners", "DOT4", "Pedal feel checked on a test drive"],
      videoUrl: "",
    },
    {
      id: "v6-spark-plugs",
      n: "Spark plugs",
      p: 425,
      d: 100,
      badges: ["100k+ miles"],
      t: "~2–3 hrs",
      inc: ["Six plugs, gapped", "Coil boots inspected", "Intake reseal as needed"],
      videoUrl: "",
    },
    {
      id: "v6-gaskets-seals",
      n: "Gasket & seal service",
      p: 0,
      d: 200,
      badges: [],
      t: "quoted",
      inc: [
        "Valve covers, cam seals, oil cooler",
        "Quoted per car once it's on the lift",
        "Photo report of what was found",
      ],
      quote: true,
      videoUrl: "",
    },
  ],

  installs: [
    {
      id: "v6-brake-install",
      n: "Brake install",
      p: 265,
      d: 75,
      labor: true,
      badges: ["Labor only"],
      t: "~2 hrs",
      inc: [
        "Pads and rotors, front or rear",
        "Customer-supplied or bought here",
        "Hardware cleaned, bed-in test drive",
      ],
      videoUrl: "",
    },
    {
      id: "v6-exhaust-intake-install",
      n: "Exhaust / intake install",
      p: 225,
      d: 75,
      labor: true,
      badges: ["Labor only"],
      t: "~2 hrs",
      inc: ["Customer-supplied or purchased here", "Fitment verified on arrival"],
      videoUrl: "",
    },
    {
      id: "v6-suspension-install",
      n: "Suspension install",
      p: 450,
      d: 150,
      labor: true,
      badges: ["Labor only"],
      t: "~4 hrs",
      inc: [
        "Coilovers, lowering springs or shocks",
        "Ride height set to your spec",
        "Alignment recommended after — not included",
      ],
      videoUrl: "",
    },
    {
      id: "v6-cosmetic-install",
      n: "Cosmetic & trim install",
      p: 0,
      d: 100,
      labor: true,
      badges: ["Labor only"],
      t: "quoted",
      inc: [
        "Carbon lips, spoilers, diffusers, splitters",
        "Badges, grilles, interior trim",
        "Quoted from photos — send them with your notes",
      ],
      quote: true,
      videoUrl: "",
    },
  ],

  parts: [
    {
      id: "v6-intake",
      b: "NLA kit",
      n: "Cold air intake",
      p: 349,
      tag: "MAP",
      badges: ["tested"],
      fit: "IS / GS / RC 350",
      with: "fresh filter",
      platforms: ["fsport"],
    },
    {
      id: "v6-axleback",
      b: "NLA kit",
      n: "Axle-back exhaust",
      p: 795,
      tag: "MAP",
      badges: ["tested"],
      fit: "IS / GS / RC 350",
      with: "exhaust install (labor)",
      platforms: ["fsport"],
    },
    {
      id: "v6-brake-kit",
      b: "NLA kit",
      n: "Brake pad & fluid kit",
      p: 329,
      tag: "kit",
      badges: ["rec"],
      fit: "Street pads · DOT4",
      with: "brake service",
      platforms: ["fsport"],
    },
  ],
};

/** Everything else. Quote-based, so nobody gets turned away. */
export const OTHER: {
  services: ServicePackage[];
  menu: ServicePackage[];
  installs: ServicePackage[];
  parts: Part[];
} = {
  services: [
    {
      id: "other-full-service",
      n: "Full-service maintenance",
      p: 0,
      d: 100,
      badges: ["rec", "All makes"],
      t: "quoted",
      inc: [
        "Oil, filters, fluids, plugs, belts",
        "Brake & suspension inspection",
        "Photo report",
      ],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-focus-service",
      n: "Focus ST / RS service",
      p: 495,
      d: 100,
      badges: ["rec"],
      t: "~3 hrs",
      inc: ["Oil & filter", "Transmission fluid", "Brake fluid flush", "Inspection"],
      videoUrl: "",
    },
    {
      id: "other-detail-ceramic",
      n: "Detail & ceramic",
      p: 600,
      d: 100,
      badges: ["Mobile available"],
      t: "~1 day",
      inc: ["Paint correction", "Ceramic coating", "Interior deep clean"],
      from: true,
      videoUrl: "",
    },
  ],

  menu: [
    {
      id: "other-oil-service",
      n: "Engine oil & filter",
      p: 0,
      d: 50,
      badges: [],
      t: "quoted",
      inc: ["Full synthetic", "OE-spec filter", "Level and leak check"],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-trans-service",
      n: "Transmission service",
      p: 0,
      d: 100,
      badges: [],
      t: "quoted",
      inc: ["Drain & fill or exchange", "Filter and pan gasket where fitted"],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-brake-service",
      n: "Brake service",
      p: 0,
      d: 100,
      badges: [],
      t: "quoted",
      inc: ["Pads, rotors, fluid", "Bed-in test drive"],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-gaskets-seals",
      n: "Gaskets & seals",
      p: 0,
      d: 150,
      badges: [],
      t: "quoted",
      inc: [
        "Valve covers, oil pan, cam seals",
        "Quoted per car once it's on the lift",
        "Photo report of what was found",
      ],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-diagnostics",
      n: "Diagnostics",
      p: 0,
      d: 75,
      badges: [],
      t: "quoted",
      inc: ["Scan, live data, road test", "Written findings before any work starts"],
      quote: true,
      videoUrl: "",
    },
  ],

  installs: [
    {
      id: "other-performance-install",
      n: "Performance install",
      p: 0,
      d: 150,
      labor: true,
      badges: ["Labor only"],
      t: "quoted",
      inc: [
        "Intake, exhaust, downpipe, suspension, brakes",
        "Customer-supplied parts welcome",
        "Fitment verified on arrival",
      ],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-brake-install",
      n: "Brake install",
      p: 0,
      d: 100,
      labor: true,
      badges: ["Labor only"],
      t: "quoted",
      inc: ["Pads and rotors, front or rear", "Customer-supplied or bought here"],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-suspension-install",
      n: "Suspension install",
      p: 0,
      d: 150,
      labor: true,
      badges: ["Labor only"],
      t: "quoted",
      inc: ["Coilovers, springs or shocks", "Ride height set to your spec"],
      quote: true,
      videoUrl: "",
    },
    {
      id: "other-cosmetic-install",
      n: "Cosmetic & trim install",
      p: 0,
      d: 100,
      labor: true,
      badges: ["Labor only"],
      t: "quoted",
      inc: ["Lips, spoilers, diffusers, splitters", "Quoted from photos"],
      quote: true,
      videoUrl: "",
    },
  ],

  parts: [],
};
