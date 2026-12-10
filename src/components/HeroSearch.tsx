"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

const EXAMPLES = ["Try “air fryer under R1500”", "Try “white sneakers”", "Try “55-inch TV”", "Try “CeraVe cleanser”"];
const SUGGESTIONS = [...CATEGORIES, "air fryer under R1500", "wireless headphones", "55-inch TV"];

/**
 * The home page's big search box. A plain form (works without JavaScript, sends people to
 * Discover with ?q=). Its example text changes every few seconds, unless someone has asked
 * their device to reduce motion.
 */
export function HeroSearch() {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setN((x) => (x + 1) % EXAMPLES.length), 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <form action="/discover" role="search" className="flex flex-col gap-2 sm:flex-row sm:gap-0">
      <input
        type="search"
        name="q"
        placeholder={EXAMPLES[n]}
        aria-label="Search for a product"
        list="hero-search-suggestions"
        autoComplete="off"
        className="h-14 min-w-0 shrink-0 sm:flex-1 sm:shrink rounded-[6px] border-2 border-[#3b4196] bg-[#1a1f5c] px-4 text-[17px] placeholder:text-mute sm:rounded-r-none sm:border-r-0"
      />
      <datalist id="hero-search-suggestions">
        {SUGGESTIONS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <button
        type="submit"
        className="btn-grad flex h-14 items-center justify-center gap-2 rounded-[6px] px-7 text-[17px] font-bold sm:rounded-l-none"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        Search
      </button>
    </form>
  );
}
