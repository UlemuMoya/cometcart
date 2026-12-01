import { shopLabel } from "@/lib/format";
import type { Product } from "@/lib/types";

/** A shop's name without notes like "(members pay R…)" or "(Volkano Flash)". */
export function shopName(shop: string): string {
  return shopLabel(shop).name.trim();
}

/** The same shop written two ways (e.g. "Nike" and "Nike South Africa") counts once. */
function shopKey(name: string): string {
  return name.toLowerCase().replace(/\s+south africa$/, "").replace(/[^a-z0-9]/g, "");
}

export type ShopSummary = { name: string; products: number };

/**
 * Every shop Cometcart compares, A to Z, with how many Discover products it has a price for.
 * Built from the live prices, so it updates by itself as shops are added or removed.
 */
export function shopsInCatalogue(catalogue: Product[]): ShopSummary[] {
  const shops = new Map<string, { names: Map<string, number>; products: Set<string> }>();
  for (const p of catalogue)
    for (const o of p.offers) {
      const name = shopName(o.shop);
      if (!name) continue;
      const key = shopKey(name);
      const s = shops.get(key) ?? { names: new Map(), products: new Set() };
      s.names.set(name, (s.names.get(name) ?? 0) + 1);
      s.products.add(p.id);
      shops.set(key, s);
    }
  return [...shops.values()]
    .map((s) => ({
      // The spelling used most often, e.g. "Nike South Africa" over a one-off "Nike".
      name: [...s.names].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0][0],
      products: s.products.size,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}

/** Whether a product has a price at this shop (Discover's "shop" filter). */
export function soldAt(product: Product, shop: string): boolean {
  const key = shopKey(shop);
  return product.offers.some((o) => shopKey(shopName(o.shop)) === key);
}
