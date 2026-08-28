/**
 * Placeholder posts for the landing-page strip.
 *
 * The strip is a dumb component that takes an array — swap this export for a
 * fetch of the Instagram Basic Display / Graph API feed and nothing else
 * changes. `image` is optional: without it the card renders the label as a
 * typographic placeholder tile.
 */
export interface FeedPost {
  id: string;
  /** Big word on the placeholder tile. */
  label: string;
  caption: string;
  /** Real IG media URL, once wired. */
  image?: string;
  /** Permalink to the post, once wired. */
  href?: string;
}

export const FEED_POSTS: FeedPost[] = [
  {
    id: "1",
    label: "RC F",
    caption:
      "RC F in bright and early from Brooklyn. Major refresh done in a few hours — Amsoil trans fluid, full filter and gasket set.",
  },
  {
    id: "2",
    label: "IS F",
    caption:
      "2UR cooling refresh: water pump, thermostat, hoses, belt. The stuff you replace once and forget about for 100k.",
  },
  {
    id: "3",
    label: "GS F",
    caption: "Headers in, tune loaded, leak-checked. Drove home to Maryland the same day.",
  },
  {
    id: "4",
    label: "IS500",
    caption: "First trans service on a new IS500. Yes, it needs it earlier than the book says.",
  },
  {
    id: "5",
    label: "LC500",
    caption: "LC500 up on the lift for a fluid service. Same 2UR V8, a very different car around it.",
  },
  {
    id: "6",
    label: "Other makes",
    caption: "Not just Lexus. All makes welcome — fluids, brakes, bolt-ons and diagnostics.",
  },
];
