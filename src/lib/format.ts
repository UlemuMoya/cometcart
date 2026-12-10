import type { Offer } from "@/lib/types";

/** Formats rand the South African way: R1 299 */
export function formatRand(amount: number): string {
  return "R" + Math.round(amount).toLocaleString("en-ZA").replace(/ /g, " ");
}

export function lowestOffer(offers: Offer[]): Offer {
  return offers.reduce((best, o) => (o.priceZar < best.priceZar ? o : best));
}

/** The line under a price: which shop is cheapest, or that every shop charges the same. */
export function priceNote(offers: Offer[], similarItems?: boolean): string {
  const best = lowestOffer(offers);
  if (offers.length < 2) return `At ${best.shop}`;
  if (similarItems) return `Similar items · cheapest at ${best.shop}`;
  if (offers.every((o) => o.priceZar === best.priceZar)) return "Same price at every shop";
  return `Lowest at ${best.shop}`;
}

/** "1 Nov 2026", the way price-checked dates are shown. */
export function formatCheckedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Johannesburg",
  });
}

/** Prices older than this are flagged as "may have changed" and listed for re-checking. */
export const STALE_AFTER_DAYS = 14;

/** Whether a price was checked longer ago than STALE_AFTER_DAYS. */
export function isStale(checkedAt: string | undefined): boolean {
  if (!checkedAt) return false;
  return Date.now() - new Date(checkedAt).getTime() > STALE_AFTER_DAYS * 24 * 60 * 60 * 1000;
}

/** "Takealot (choose your shade)" → name "Takealot", note "choose your shade", so the note can sit on its own line. */
export function shopLabel(shop: string): { name: string; note?: string } {
  const m = shop.match(/^(.*?)\s*\((.+)\)\s*$/);
  if (!m) return { name: shop };
  // Shop notes are typed by hand ("members pay R5,999"); write their prices like ours: R5 999.
  const note = m[2].replace(/R\s?(\d{1,3}(?:[, ]\d{3})+)/g, (_, n: string) => "R" + n.replace(/[, ]/g, "\u00a0"));
  return { name: m[1], note };
}

/** Text without its bracketed parts: "JBL Flip 7 Speaker (Black)" → "JBL Flip 7 Speaker", for tidy cards.
 *  Product pages keep the full name, model numbers included. */
export function withoutBrackets(text: string): string {
  return text.replace(/\s*\([^)]*\)/g, "").replace(/\s{2,}/g, " ").trim() || text;
}
