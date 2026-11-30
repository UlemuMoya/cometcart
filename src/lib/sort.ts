import type { Product } from "@/lib/types";

/** The orders Discover offers. "price" is the default and is left out of web addresses. */
export const SORTS = [
  { value: "price", label: "Lowest price" },
  { value: "saving", label: "Biggest saving" },
  { value: "newest", label: "Newest" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export function parseSort(value: unknown): Sort {
  return SORTS.some((s) => s.value === value) ? (value as Sort) : "price";
}

const cheapest = (p: Product) => Math.min(...p.offers.map((o) => o.priceZar));

/**
 * How much a shopper saves by buying at the cheapest shop instead of the dearest.
 * Only counted when every shop sells the identical product (the same rule as the home
 * page's "Biggest savings today"), so a gap between similar items never counts as a saving.
 */
export function saving(p: Product): number {
  if (p.similarItems || p.offers.length < 2) return 0;
  const prices = p.offers.map((o) => o.priceZar);
  return Math.max(...prices) - Math.min(...prices);
}

/** Savings smaller than this aren't badged, as on the home page's "Biggest savings today". */
export const MIN_SAVING = 20;

/** The saving to badge on a card, or null when there's no real saving worth showing. */
export function badgeSaving(p: Product): number | null {
  const s = saving(p);
  return s >= MIN_SAVING ? s : null;
}

/** Reorders products without dropping any. Ties keep the cheapest first. */
export function sortProducts(products: Product[], sort: Sort): Product[] {
  const byPrice = [...products].sort((a, b) => cheapest(a) - cheapest(b));
  if (sort === "saving") return byPrice.sort((a, b) => saving(b) - saving(a));
  if (sort === "newest")
    return byPrice.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return byPrice;
}

/** Whether a product was added to Cometcart in the last `days` days. */
export function addedWithin(p: Product, days: number): boolean {
  return !!p.createdAt && Date.now() - new Date(p.createdAt).getTime() < days * 864e5;
}
