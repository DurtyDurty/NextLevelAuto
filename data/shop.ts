/**
 * The shop itself. Every phone number, address and hours line on the site
 * reads from here — change it once, it changes everywhere.
 */
export const SHOP = {
  name: "Next Level Auto",
  tagline: "Quality · Performance · Detailing · Maintenance",
  city: "North Plainfield, NJ",
  /**
   * Street address for the ship-to-shop block and the calendar invite location.
   * TODO(Otis): confirm the exact street address parts should ship to.
   */
  address: {
    line1: "Next Level Auto",
    line2: "North Plainfield, NJ 07062",
    /** Single-line form for calendar invites. */
    oneLine: "Next Level Auto, North Plainfield, NJ 07062",
  },
  phone: "(973) 960-2431",
  /** tel: form. */
  phoneHref: "tel:+19739602431",
  email: "Otis@nextlevelautonj.net",
  instagram: "v12eatr",
  instagramUrl: "https://www.instagram.com/v12eatr/",
  hoursLine: "Mon–Fri 7am–5pm · Sat 7am–1pm · Sun closed",
  /** Mobile service surcharge, whole dollars. */
  mobileFee: 75,
  /** How many business days before an appointment parts must land. */
  partsLeadDays: 3,
  /** Free reschedule window. */
  rescheduleHours: 48,
} as const;

export const POLICY = {
  heading: "Customer-supplied parts",
  short:
    "No warranty on the part itself. Wrong-fit or defective parts billed for removal and reinstall. Parts must arrive 3 business days before your appointment.",
  checkbox:
    "I've read the customer-supplied parts policy. Parts I bring or buy here are mine; labor is billed as quoted.",
} as const;
