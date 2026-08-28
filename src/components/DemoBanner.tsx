import { SHOP } from "@data/shop";
import { DEMO_MODE } from "@/lib/demo";

/**
 * The strip that keeps the preview honest.
 *
 * It sits above the header on every page, so nobody can land deep in the site —
 * on a vehicle page from a shared link, say — and mistake sample pricing for
 * the shop's real prices or think the calendar takes real appointments. The
 * phone number is here because it is the one thing on the site that does work.
 *
 * Renders nothing once NEXT_PUBLIC_DEMO_MODE=false.
 */
export function DemoBanner() {
  if (!DEMO_MODE) return null;

  return (
    <div className="border-b border-line bg-panel px-4 py-2 text-center text-[13px] leading-snug text-body">
      <b className="font-display uppercase tracking-wide text-paper">Preview</b>{" "}
      <span className="text-muted">·</span> Design and pricing are samples, and online booking is
      switched off — nothing here reaches the shop.{" "}
      <a href={SHOP.phoneHref} className="whitespace-nowrap underline hover:text-paper">
        Call {SHOP.phone}
      </a>{" "}
      to book for real.
    </div>
  );
}
