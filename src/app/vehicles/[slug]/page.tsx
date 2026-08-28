import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { VEHICLES, getVehicle } from "@data/vehicles";
import { PartCard } from "@/components/PartCard";
import { ServiceCard } from "@/components/ServiceCard";
import { ServiceMenuCard } from "@/components/ServiceMenuCard";
import { BookLaborCard } from "@/components/BookLaborCard";

export function generateStaticParams() {
  return VEHICLES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getVehicle(slug);
  if (!vehicle) return { title: "Not found" };

  return {
    title: `${vehicle.name} service & parts`,
    description: vehicle.blurb,
    openGraph: {
      title: `${vehicle.name} · Next Level Auto`,
      description: vehicle.blurb,
      images: ["/next-level-auto-logo.png"],
    },
  };
}

export default async function VehiclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vehicle = getVehicle(slug);
  if (!vehicle) notFound();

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
            / {vehicle.crumb}
          </div>
          <h1 className="mb-2 font-display text-[clamp(44px,7vw,84px)] font-extrabold uppercase leading-[0.95]">
            {vehicle.name}
          </h1>
          <div className="font-mono text-[13px] tracking-[0.1em] text-brand">{vehicle.eng}</div>
          <p className="mt-3 max-w-[620px] text-muted">{vehicle.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {vehicle.known.map((k) => (
              <span
                key={k}
                className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted"
              >
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="py-11">
        <div className="wrap">
          <p className="eyebrow">Service packages</p>
          <h2 className="h2">Book the job, not the guesswork</h2>
          <p className="sub">
            What Otis actually replaces on these cars, with the &ldquo;while you&rsquo;re in
            there&rdquo; parts included. Sample pricing — final numbers come from the shop.
          </p>
          <div className="grid-cards">
            {vehicle.services.map((s) => (
              <ServiceCard key={s.id} service={s} vehicleSlug={vehicle.slug} />
            ))}
          </div>

          <h3 className="mb-1 mt-9 font-display text-[26px] uppercase leading-tight">
            Or build the visit yourself
          </h3>
          <p className="sub">
            Tick what your car needs. Everything you pick lands on one work order, for one
            appointment.
          </p>
          <div className="grid-cards">
            <ServiceMenuCard
              title="Service package"
              blurb="Maintenance, à la carte. Combine as many as you need — trans fluid and an oil change on the same visit costs one trip."
              items={vehicle.menu}
              vehicleSlug={vehicle.slug}
            />
            <ServiceMenuCard
              title="Installs"
              blurb="Labor only, for parts you bring or buy here. Brakes, performance, cosmetic — your call on what goes on."
              items={vehicle.installs}
              vehicleSlug={vehicle.slug}
              ctaLabel="Add installs to work order"
            />
          </div>

          <p className="note mt-3.5">
            Sample pricing. Every price, deposit and time estimate is a placeholder until the shop
            confirms it.
          </p>
        </div>
      </section>

      <section className="border-t border-line py-11">
        <div className="wrap">
          <p className="eyebrow">Upgrade parts · you buy, we install</p>
          <h2 className="h2">Buy here, it&rsquo;s waiting at the shop</h2>
          <p className="sub">
            Parts are yours — ship them home or hold them for your appointment. Bringing your own?
            Just book the labor.
          </p>

          {vehicle.parts.length > 0 ? (
            <>
              <div className="grid-cards">
                {vehicle.parts.map((p) => (
                  <PartCard key={p.id} part={p} />
                ))}
              </div>
              <p className="note mt-3.5">
                <Link href="/parts" className="underline">
                  See the full parts store
                </Link>{" "}
                — Suckerpunch, ZenCarbonFiber, PPE and JDM Culture.
              </p>
            </>
          ) : (
            <div className="grid-cards">
              <BookLaborCard />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
