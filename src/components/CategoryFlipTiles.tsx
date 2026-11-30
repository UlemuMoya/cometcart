"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COLOUR_CYCLE as COLOURS } from "@/components/CategoryIcon";
import { CATEGORIES } from "@/lib/categories";
import { EVERYTHING_PHOTO, INSPIRATION } from "@/data/inspiration";

// Every category plus one "Everything" tile, so the tiles fill even rows (3 rows of 6).
const ALL = "Everything";
const TILES: string[] = [...CATEGORIES, ALL];

const discover = (cat: string, max?: number) => {
  const q = new URLSearchParams();
  if (cat !== ALL) q.set("cat", cat);
  if (max) q.set("max", String(max));
  return `/discover${q.size ? `?${q}` : ""}`;
};

// The licensed category photos (Pexels). Categories without one keep their colour.
const PHOTOS = new Map<string, { image: string; focus?: string; zoom?: number; zoomFrom?: string }>([
  ...INSPIRATION.map((t) => [t.category as string, t] as const),
  [ALL, EVERYTHING_PHOTO],
]);

const optionClass =
  "flex h-[36px] items-center justify-center rounded-[3px] border border-line bg-bg text-[13px] hover:border-mute md:h-[38px] md:text-sm";

/** "Shop by category": tap a tile to flip it and pick a budget, or see the whole category. */
export function CategoryFlipTiles() {
  const [flipped, setFlipped] = useState<string | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const fronts = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastFlipped = useRef<string | null>(null);

  // Keyboard and screen-reader users stay on the tile they flipped, front or back.
  useEffect(() => {
    if (flipped) back.current?.focus();
    else if (lastFlipped.current) fronts.current[lastFlipped.current]?.focus();
    lastFlipped.current = flipped;
  }, [flipped]);

  return (
    <ul className="grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-2.5">
      {TILES.map((c, i) => {
        const [from, to] = COLOURS[i % COLOURS.length];
        const photo = PHOTOS.get(c);
        return (
          <li key={c} className="relative h-40 md:h-32">
            {flipped === c ? (
              <div className="flip-in absolute inset-0 flex flex-col gap-1 rounded-[4px] border border-line bg-card p-1.5 md:p-2">
                <button
                  ref={back}
                  type="button"
                  onClick={() => setFlipped(null)}
                  aria-label={`Back to the ${c} tile`}
                  className="flex h-9 items-center gap-1 px-0.5 text-left font-display text-[17px] font-semibold md:h-10 md:gap-1.5 md:px-1 md:text-[21px]"
                >
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-warm)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  {c}
                </button>
                <Link href={discover(c, 500)} className={optionClass}>
                  Under R500
                </Link>
                <Link href={discover(c, 1000)} className={optionClass}>
                  Under R1 000
                </Link>
                <Link href={discover(c)} className="btn-grad flex h-[36px] items-center justify-center rounded-[3px] text-[13px] font-medium md:h-[38px] md:text-sm">
                  See all<span className="sr-only"> {c}</span>
                </Link>
              </div>
            ) : (
              <button
                ref={(el) => {
                  fronts.current[c] = el;
                }}
                type="button"
                onClick={() => setFlipped(c)}
                aria-label={`${c}: show budget options`}
                style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
                className="flip-in absolute inset-0 flex items-end overflow-hidden rounded-[4px] p-2.5 text-left text-white md:p-3"
              >
                {photo && (
                  <>
                    <Image
                      src={photo.image}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 33vw, 160px"
                      className="object-cover"
                      style={{
                        objectPosition: photo.focus ?? "50% 50%",
                        ...(photo.zoom ? { transform: `scale(${photo.zoom})`, transformOrigin: photo.zoomFrom ?? photo.focus } : {}),
                      }}
                    />
                    {/* A dark fade at the bottom keeps the white category name readable on any photo. */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[linear-gradient(0deg,rgba(5,11,36,.85),rgba(5,11,36,.1)_65%)]"
                    />
                  </>
                )}
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute right-2 top-2 opacity-90 md:right-3 md:top-3 [filter:drop-shadow(0_1px_3px_rgba(0,0,0,.6))]">
                  <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
                  <path d="M3 21v-5h5" />
                </svg>
                <span className="relative font-display text-[19px] font-semibold leading-tight [text-shadow:0_1px_6px_rgba(0,0,0,.5)] md:text-[22px]">{c}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
