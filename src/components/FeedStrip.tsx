"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { FeedPost } from "@data/feed";

/**
 * The auto-scrolling "from the shop" strip.
 *
 * Deliberately dumb: it takes an array of posts. Swap the array for a real
 * Instagram feed fetch and nothing in here changes. Pauses on hover and touch,
 * and doesn't move at all when the visitor asks for reduced motion.
 */
export function FeedStrip({ posts, intervalMs = 3200 }: { posts: FeedPost[]; intervalMs?: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const dirRef = useRef<1 | -1>(1);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    const id = setInterval(() => {
      if (pausedRef.current) return;
      const max = track.scrollWidth - track.clientWidth;
      if (max <= 0) return;
      if (track.scrollLeft >= max - 2) dirRef.current = -1;
      if (track.scrollLeft <= 0) dirRef.current = 1;
      const step = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 260;
      track.scrollBy({ left: dirRef.current * (step + 12), behavior: "smooth" });
    }, intervalMs);

    return () => clearInterval(id);
  }, [reducedMotion, intervalMs]);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = (delay = 0) => {
    if (delay) setTimeout(() => (pausedRef.current = false), delay);
    else pausedRef.current = false;
  };

  return (
    <div
      ref={trackRef}
      className="no-scrollbar flex gap-3 overflow-x-auto pb-1.5 [scroll-snap-type:x_mandatory]"
      onPointerEnter={pause}
      onPointerLeave={() => resume()}
      onTouchStart={pause}
      onTouchEnd={() => resume(2500)}
      onFocusCapture={pause}
      onBlurCapture={() => resume()}
    >
      {posts.map((post) => {
        const card = (
          <>
            {post.image ? (
              <div className="relative aspect-square">
                <Image
                  src={post.image}
                  alt={post.label}
                  fill
                  className="object-cover"
                  sizes="260px"
                />
              </div>
            ) : (
              <div className="grid aspect-square place-items-center bg-gradient-to-br from-[#1c1c1f] to-[#0f0f11] font-display text-[40px] font-extrabold uppercase text-muted">
                {post.label}
              </div>
            )}
            <p className="m-0 px-3.5 py-3 text-[13px] text-body">{post.caption}</p>
          </>
        );

        return (
          <article
            key={post.id}
            className="flex-[0_0_min(260px,78vw)] overflow-hidden rounded-xl border border-line bg-panel [scroll-snap-align:start]"
          >
            {post.href ? (
              <a href={post.href} target="_blank" rel="noopener noreferrer" className="block">
                {card}
              </a>
            ) : (
              card
            )}
          </article>
        );
      })}
    </div>
  );
}
