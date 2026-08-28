/**
 * Shapes shared by the data files in /data and the app in /src.
 *
 * Everything the shop edits lives in /data. These types exist so a bad edit
 * shows up as a build error instead of a blank page in front of a customer.
 */

/** Free-text badges render as-is; 'rec' and 'tested' get special styling. */
export type Badge = "rec" | "tested" | (string & {});

export interface ServicePackage {
  /** Stable id, used in work orders and analytics. */
  id: string;
  /** Display name. */
  n: string;
  /** Price in whole dollars. 0 when `quote` is true. */
  p: number;
  /** Deposit in whole dollars, applied to the final invoice. */
  d: number;
  badges: Badge[];
  /** Time estimate, customer-facing: "~4–5 hrs · same day". */
  t: string;
  /** What's included — the "no back-and-forth on scope" list. */
  inc: string[];
  /** Labor-only install. Customer supplies the part or buys it here. */
  labor?: boolean;
  /** Price is a starting point ("from $600"). */
  from?: boolean;
  /** No price yet — the deposit holds the date and the shop quotes it. */
  quote?: boolean;
  /** Vimeo/YouTube embed URL. Empty renders the dashed "Otis explains" slot. */
  videoUrl?: string;
}

export interface Part {
  id: string;
  /** Brand name; must match a brand in /data/catalog.ts. */
  b: string;
  n: string;
  /** Price in whole dollars. 0 when `quote` is true. */
  p: number;
  /** Short price-adjacent tag: 'MAP', 'kit', 'in stock', 'quoted'. */
  tag: string;
  badges: Badge[];
  /** Fitment, customer-facing: "IS F · RC F · GS F · IS500". */
  fit: string;
  /** "Recommended with:" — the gaskets, hardware and service that go with it. */
  with: string;
  /** Price on request. */
  quote?: boolean;
  /**
   * Vehicle slugs this fits, for the parts-store vehicle filter.
   * Empty array means "shows for every vehicle".
   */
  platforms: VehicleSlug[];
}

export type VehicleSlug =
  | "isf"
  | "rcf"
  | "gsf"
  | "is500"
  | "lc500"
  | "fsport"
  | "other";

export interface Vehicle {
  slug: VehicleSlug;
  name: string;
  /** Breadcrumb trail: "Lexus F / IS F". */
  crumb: string;
  /** Engine line: "2008–2014 · 5.0L 2UR-GSE V8 · 8AT". */
  eng: string;
  blurb: string;
  /** "Known for" chips. */
  known: string[];
  /** Menu grouping. */
  group: "Lexus F" | "Lexus F Sport" | "Everything else";
  /** Short engine line for the hamburger menu. */
  menuEng: string;
  /** Value for the work order's model dropdown. */
  modelOption: string;
  /** Bundles — the one-click cards. "Major refresh", "Cooling refresh". */
  services: ServicePackage[];
  /**
   * À la carte maintenance, ticked from the "Service package" tile. Trans
   * fluid, oil, gaskets, valley plate — the jobs a customer combines for one
   * visit rather than picking a prepackaged bundle.
   */
  menu: ServicePackage[];
  /**
   * Labor-only work, ticked from the "Installs" tile. Brakes through
   * performance and cosmetic — the customer supplies the part or buys it here.
   */
  installs: ServicePackage[];
  parts: Part[];
}

// ---------------------------------------------------------------------------
// Work order
// ---------------------------------------------------------------------------

export type ServiceLocation = "shop" | "mobile";
export type ShipMode = "shop" | "home";

export interface WorkOrderPart {
  id: string;
  n: string;
  p: number;
  quote?: boolean;
  mode: ShipMode;
}

export interface WorkOrderService {
  id: string;
  n: string;
  p: number;
  d: number;
  quote?: boolean;
  /** Time estimate, carried through so the shop sees it on the work order. */
  t?: string;
}

/** What the customer builds up in the drawer. */
export interface WorkOrderState {
  /**
   * A visit can combine jobs — trans fluid and an oil change and a valley
   * plate. Order is the order they were added, which is how the drawer and the
   * emailed work order list them.
   */
  services: WorkOrderService[];
  parts: WorkOrderPart[];
  loc: ServiceLocation;
  vehicleSlug: VehicleSlug | null;
  year: string;
  model: string;
  miles: string;
  /** ISO date, YYYY-MM-DD, shop-local. */
  date: string | null;
  /** 24h "HH:MM", shop-local. */
  time: string | null;
  notes: string;
  name: string;
  email: string;
  phone: string;
  /** Where they're driving from — the shop wants to know its real radius. */
  city: string;
  /** Required when loc is 'mobile'. */
  serviceAddress: string;
  policyAccepted: boolean;
}

export interface BookingTotals {
  servicePrice: number;
  partsTotal: number;
  mobileFee: number;
  estimatedTotal: number;
  deposit: number;
  /** deposit + parts — what a payment processor would charge today. */
  dueToday: number;
}

/** A booking as persisted in /data/bookings.json. */
export interface Booking {
  /** "NLA-48210". */
  id: string;
  createdAt: string;
  status: "pending" | "confirmed";
  vehicle: {
    slug: VehicleSlug | null;
    year: string;
    model: string;
    miles: string;
  };
  services: WorkOrderService[];
  parts: WorkOrderPart[];
  loc: ServiceLocation;
  date: string;
  time: string;
  notes: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    city: string;
    serviceAddress: string;
  };
  totals: BookingTotals;
  /** MVP: no charge is made. Gated by PAYMENTS_ENABLED. */
  depositStatus: "stubbed-unpaid" | "paid";
  /** What actually happened when we tried to notify the shop. */
  notification: {
    emailed: boolean;
    detail: string;
  };
}

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

export interface Slot {
  /** 24h "HH:MM". */
  time: string;
  /** "7:00" / "1:00" — how the shop says it. */
  label: string;
  available: boolean;
  reason?: string;
}

export interface DayAvailability {
  /** YYYY-MM-DD. */
  date: string;
  open: boolean;
  reason?: string;
  slots: Slot[];
}
