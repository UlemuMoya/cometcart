"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type PriceGap = {
  id: string;
  name: string;
  href: string;
  /** "R3 000" */
  save: string;
  /** Cheapest first. */
  rows: { shop: string; note?: string; price: string }[];
};

/**
 * Home page: "Biggest price gaps right now". Shows one real product at a time with its three
 * shops, cheapest first, and turns to the next every few seconds. It stops turning while
 * someone points at it or tabs into it, and never turns for people who asked to reduce motion.
 */
export function PriceGapCard({ gaps }: { gaps: PriceGap[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || gaps.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % gaps.length), 6000);
    return () => clearInterval(t);
  }, [paused, gaps.length]);

  const gap = gaps[i];
  if (!gap) return null;

  return (
    <div
      className="flex flex-col gap-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex flex-col gap-3 rounded-[8px] border border-line bg-[#131d5a] p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[12px] font-bold uppercase tracking-[.08em] text-warm">Biggest price gaps right now</h2>
          {gaps.length > 1 && (
            <span className="text-[12px] text-mute">
              {i + 1} of {gaps.length}
            </span>
          )}
        </div>
        <p key={gap.id} className="gap-in font-display text-[26px] font-semibold leading-[1.1]">
          {gap.name}
        </p>
        <ol className="flex flex-col gap-2">
          {gap.rows.map((r, k) => (
            <li
              key={gap.id + r.shop + k}
              className={`gap-in flex items-center justify-between gap-3 rounded-[5px] border px-3 py-2.5 ${
                k === 0 ? "border-warm bg-[rgba(94,234,212,.08)]" : "border-line bg-[#0c1745]"
              }`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">{r.shop}</span>
                <span className="text-[12px] text-mute">{k === 0 ? "Cheapest" : r.note}</span>
              </span>
              <span className={`text-[18px] font-bold ${k === 0 ? "text-warm" : ""}`}>{r.price}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-warm px-3 py-1.5 text-[14px] font-bold text-[#062a24]">You save {gap.save}</span>
          <Link href={gap.href} className="text-[14px] font-semibold text-acc underline">
            Compare all shops<span className="sr-only"> for {gap.name}</span>
          </Link>
        </div>
      </div>
      {gaps.length > 1 && (
        <div className="flex justify-center">
          {gaps.map((g, k) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show ${g.name}`}
              aria-current={k === i ? "true" : undefined}
              className="flex h-8 w-11 items-center justify-center"
            >
              <span
                className={`block h-2 rounded-full transition-[width] motion-reduce:transition-none ${
                  k === i ? "w-7 bg-[#f472b6]" : "w-2 bg-[#4a5099]"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
