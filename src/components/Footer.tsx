import { POLICY, SHOP } from "@data/shop";

export function Footer() {
  return (
    <footer className="border-t border-line py-8 text-[13px] text-muted">
      <div className="wrap grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <div>
          <b className="mb-1 block text-paper">{SHOP.name}</b>
          {SHOP.address.line2}
          <br />
          <a href={SHOP.phoneHref} className="underline">
            {SHOP.phone}
          </a>{" "}
          ·{" "}
          <a href={`mailto:${SHOP.email}`} className="underline">
            {SHOP.email}
          </a>
        </div>
        <div>
          <b className="mb-1 block text-paper">Hours</b>
          Mon–Fri 7am–5pm
          <br />
          Sat 7am–1pm · Sun closed
        </div>
        <div>
          <b className="mb-1 block text-paper">{POLICY.heading}</b>
          {POLICY.short}
        </div>
        <div>
          <b className="mb-1 block text-paper">MVP prototype</b>
          Prices are placeholders. Booking and payment are simulated.
        </div>
      </div>
    </footer>
  );
}
