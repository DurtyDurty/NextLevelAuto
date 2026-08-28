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
    image: "/feed/rcf.jpg",
    caption:
      "RC F opened up for a major refresh — Amsoil trans fluid, full filter and gasket set.",
  },
  {
    id: "2",
    label: "IS F",
    image: "/feed/isf.jpg",
    caption:
      "2UR cooling refresh: water pump, thermostat, hoses, belt. The stuff you replace once and forget about for 100k.",
  },
  {
    id: "3",
    label: "GS F",
    image: "/feed/gsf.jpg",
    caption: "Headers in, tune loaded, leak-checked. Drove home to Maryland the same day.",
  },
  {
    id: "4",
    label: "IS500",
    image: "/feed/is500.jpg",
    caption: "First trans service on a new IS500. Yes, it needs it earlier than the book says.",
  },
  {
    id: "5",
    label: "LC500",
    image: "/feed/lc500.jpg",
    caption: "LC500 buttoned up and back outside. Same 2UR V8, a very different car around it.",
  },
  {
    id: "6",
    label: "Other makes",
    image: "/feed/other-make.jpg",
    caption: "Not just Lexus — R35 in the bay. All makes welcome.",
  },
];
