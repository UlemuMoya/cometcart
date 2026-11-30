"use client";

import { useRouter } from "next/navigation";
import { SORTS, type Sort } from "@/lib/sort";

/**
 * Discover's "Sort by" dropdown. Each option's address is worked out on the page, so the
 * current search, category and price filter stay put when the order changes.
 */
export function SortSelect({ current, hrefs }: { current: Sort; hrefs: Record<Sort, string> }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm text-mute">
      Sort by
      <select
        value={current}
        onChange={(e) => router.push(hrefs[e.target.value as Sort], { scroll: false })}
        className="rounded-[3px] border border-line bg-card px-2.5 py-1.5 text-sm text-ink hover:border-mute"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}
