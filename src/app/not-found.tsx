import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-20">
      <div className="wrap">
        <p className="eyebrow">404</p>
        <h1 className="h2">That page isn&rsquo;t here</h1>
        <p className="sub">
          Pick your car from the menu, or head to the parts store. If you were mid-booking, your
          work order is still open in the drawer.
        </p>
        <Link href="/" className="cta px-5 py-3 no-underline">
          Back to the shop
        </Link>
      </div>
    </section>
  );
}
