import Image from "next/image";
import { FEED_POSTS } from "@data/feed";
import { SHOP } from "@data/shop";
import { FeedStrip } from "@/components/FeedStrip";
import { HomeCtas } from "@/components/HomeCtas";

export default function HomePage() {
  return (
    <>
      <section
        className="grid min-h-[calc(100vh-64px)] items-center py-14 text-center"
        style={{
          background:
            "radial-gradient(900px 340px at 15% 0%, rgba(255,255,255,.07), transparent 60%)," +
            "repeating-linear-gradient(90deg, transparent 0 118px, rgba(255,255,255,.025) 118px 119px)",
        }}
      >
        <div className="wrap">
          <Image
            src="/next-level-auto-logo.png"
            alt={`${SHOP.name} — ${SHOP.tagline}`}
            width={300}
            height={300}
            priority
            className="mx-auto mb-6 block w-[min(300px,60vw)] drop-shadow-[0_20px_50px_rgba(0,0,0,.6)]"
          />
          <p className="mx-auto mb-7 max-w-[560px] text-[19px] text-muted">
            Lexus F specialist in North Plainfield, NJ. Performance, maintenance and detailing — in
            shop or mobile, all makes welcome.
          </p>
          <HomeCtas />
        </div>
      </section>

      <section className="pb-12">
        <div className="wrap">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow mb-0">From the shop · @{SHOP.instagram}</p>
            <a
              className="ghost px-3 py-2 text-[13px] no-underline"
              href={SHOP.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow on Instagram
            </a>
          </div>

          <FeedStrip posts={FEED_POSTS} />

          <p className="note mt-2.5">
            Placeholder posts. Wire this strip to the Instagram feed and it updates itself.
          </p>
        </div>
      </section>

      <section className="border-t border-line py-11">
        <div className="wrap">
          <p className="eyebrow">How it works</p>
          <h2 className="h2">One work order, start to finish</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Step title="Pick the job">
              Choose a package or labor-only install for your platform.
            </Step>
            <Step title="Lock the date">
              Pay a deposit, choose in-shop or mobile, tell us about the car.
            </Step>
            <Step title="Parts arrive first">
              Anything you buy here ships to the shop and is checked before you show up.
            </Step>
            <Step title="Drive home done">
              Work starts on arrival. Photo report and invoice by text.
            </Step>
          </div>
        </div>
      </section>
    </>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t-2 border-brand pt-3">
      <b className="block font-display text-xl uppercase">{title}</b>
      <p className="mt-1 text-sm text-muted">{children}</p>
    </div>
  );
}
