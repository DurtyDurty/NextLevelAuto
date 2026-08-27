import Link from "next/link";
import type { Metadata } from "next";
import { BRANDS } from "@data/catalog";
import { POLICY, SHOP } from "@data/shop";
import { PartsBrowser } from "@/components/PartsBrowser";

export const metadata: Metadata = {
  title: "Parts store",
  description:
    "Curated parts from Suckerpunch, ZenCarbonFiber, PPE and JDM Culture. Hold them at the shop for your appointment or ship them home.",
  openGraph: {
    title: "Parts store · Next Level Auto",
    description: "You buy, we install. Hold at shop for your appointment or ship to your door.",
    images: ["/next-level-auto-logo.png"],
  },
};

export default function PartsPage() {
  return (
    <>
      <div
        className="border-b border-line py-11 pb-8"
        style={{
          background:
            "radial-gradient(700px 260px at 10% 0%, rgba(255,255,255,.06), transparent 60%)",
        }}
      >
        <div className="wrap">
          <div className="mb-2.5 font-mono text-xs tracking-[0.06em] text-muted">
            <Link href="/" className="underline">
              Home
            </Link>{" "}
            / Parts store
          </div>
          <h1 className="mb-2 font-display text-[clamp(44px,7vw,84px)] font-extrabold uppercase leading-[0.95]">
            Parts store
          </h1>
          <div className="font-mono text-[13px] tracking-[0.1em] text-brand">
            Curated brands · you buy, we install or ship home
          </div>
          <p className="mt-3 max-w-[620px] text-muted">
            Only the brands that come through the shop and hold up: {BRANDS.join(", ")}. Every part
            can be held at the shop for your appointment or shipped to your door.
          </p>
        </div>
      </div>

      <section className="py-11">
        <div className="wrap">
          <PartsBrowser />

          <p className="note mt-4">
            Sample catalog. Product names and prices are placeholders until dealer pricing is
            loaded.
          </p>
          <p className="note mt-2 max-w-[620px]">
            <b className="text-paper">{POLICY.heading}:</b> {POLICY.short} Ship held parts to{" "}
            {SHOP.address.line1}, {SHOP.address.line2} and mark the box with your work order number.
          </p>
        </div>
      </section>
    </>
  );
}
