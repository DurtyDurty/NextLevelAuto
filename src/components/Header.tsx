"use client";

import Image from "next/image";
import Link from "next/link";
import { SHOP } from "@data/shop";
import { useWorkOrder } from "@/components/WorkOrderProvider";

export function Header() {
  const { toggleMenu, openDrawer } = useWorkOrder();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ink/[0.92] backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleMenu}
            aria-label="Choose your car"
            className="grid h-[42px] w-[42px] place-items-center rounded-md border border-line
              transition-colors hover:border-paper"
          >
            <span className="sr-only">Choose your car</span>
            <span aria-hidden className="my-[2px] block h-0.5 w-[18px] bg-paper" />
            <span aria-hidden className="my-[2px] block h-0.5 w-[18px] bg-paper" />
            <span aria-hidden className="my-[2px] block h-0.5 w-[18px] bg-paper" />
          </button>

          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full">
              <Image
                src="/next-level-auto-logo.png"
                alt=""
                width={44}
                height={44}
                className="h-full w-full object-contain"
                priority
              />
            </span>
            <span className="font-display text-xl font-extrabold uppercase leading-none tracking-[0.04em]">
              {SHOP.name}
              <small className="block font-sans text-[10px] font-medium tracking-[0.12em] text-muted">
                {SHOP.city} · @{SHOP.instagram}
              </small>
            </span>
          </Link>
        </div>

        <button type="button" className="cta" onClick={openDrawer}>
          Book
        </button>
      </div>
    </header>
  );
}
