import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageIntro } from "@/components/PageIntro";
import { getCatalogue } from "@/lib/catalogue";
import { shopsInCatalogue } from "@/lib/shops";

export const metadata: Metadata = {
  title: "Shops we compare",
  description: "Every South African shop whose prices Cometcart compares, and how many products each has.",
  alternates: { canonical: "/shops" },
};

/**
 * Every shop Cometcart compares, A to Z, built from today's prices: when the daily update adds
 * or replaces a shop, this page follows by itself. Names only; logos belong to the shops.
 */
export default async function ShopsPage() {
  await connection(); // built fresh on each visit, so today's price checks show straight away
  const shops = shopsInCatalogue(await getCatalogue());

  return (
    <section>
      <PageIntro
        title="Shops we compare"
        intro={`Cometcart compares prices at ${shops.length} South African shops. Tap a shop to see everything we compare there.`}
      />

      {shops.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {shops.map((s) => (
            <li key={s.name}>
              <Link
                href={`/discover?shop=${encodeURIComponent(s.name)}`}
                className="lift flex h-full flex-col gap-0.5 rounded-[4px] border border-edge bg-card px-3.5 py-3 hover:border-mute"
              >
                <span className="font-semibold">{s.name}</span>
                <span className="text-sm text-mute">
                  {s.products} product{s.products === 1 ? "" : "s"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-mute">Shops will appear here as products are added.</p>
      )}

      <p className="mt-6 max-w-[640px] text-sm text-mute">
        Cometcart doesn’t sell anything: “Visit shop” takes you straight to the shop’s own page. Prices are checked
        regularly and can change, so always confirm on the shop’s site. Run a shop?{" "}
        <Link href="/list-your-shop" className="text-acc underline">
          List your shop
        </Link>
        .
      </p>
    </section>
  );
}
