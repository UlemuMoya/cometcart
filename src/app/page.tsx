import { CategoryFlipTiles } from "@/components/CategoryFlipTiles";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { shopsInCatalogue } from "@/lib/shops";
import { HeroSearch } from "@/components/HeroSearch";
import { PriceGapCard, type PriceGap } from "@/components/PriceGapCard";
import { getCatalogue } from "@/lib/catalogue";
import type { Metadata } from "next";
import { formatRand, shopLabel, withoutBrackets } from "@/lib/format";
import { badgeSaving, saving } from "@/lib/sort";
import type { Product } from "@/lib/types";

const HOME_DESCRIPTION =
  "Compare prices at Takealot, Makro, Woolworths and more South African shops. Prices re-checked every day, cheapest first. Free.";

export const metadata: Metadata = {
  // The words people search for: "compare prices in South Africa".
  title: { absolute: "Compare Prices in South Africa | Cometcart" },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: "Compare Prices in South Africa | Cometcart", description: HOME_DESCRIPTION },
};

const STEPS = ["Search in your own words", "Compare shops, cheapest first", "Save it or share on WhatsApp"];

/** The line under the heading. The shop strip below names and counts the shops, so this doesn't. */
const INTRO = "Search for any product, compare its price at shops across South Africa, and buy it from the shop that charges the least.";

export default function Home(props: PageProps<"/">) {
  return (
    <>
      <Suspense>
        <AccountDeleted searchParams={props.searchParams} />
      </Suspense>
      <section className="mast mb-4 mt-[22px] flex flex-wrap gap-8 rounded-[8px] px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex min-w-0 flex-[999_1_380px] flex-col gap-4">
          <p className="flex items-center gap-2 text-[14px] text-warm">
            <span aria-hidden="true" className="live-dot inline-block h-2 w-2 rounded-full bg-warm" />
            Prices re-checked every day
          </p>
          <h1 className="font-display text-[clamp(44px,7vw,66px)] font-medium leading-[1.02]">
            <span className="text-[#f9a8d4]">Compare Prices</span>
            <br />
            in South Africa
          </h1>
          <p className="max-w-[52ch] text-[17px] text-soft">{INTRO}</p>
          <HeroSearch />
        </div>
        <div className="min-w-0 flex-[1_1_300px]">
          <Suspense fallback={<div className="h-[380px] animate-pulse rounded-[8px] bg-card motion-reduce:animate-none" />}>
            <PriceGaps />
          </Suspense>
        </div>
      </section>

      <Suspense>
        <ShopStrip />
      </Suspense>

      {/* How it works, in one short line. */}
      <ol className="my-5 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] text-soft">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-line text-[13px] font-bold text-warm">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mb-2 text-center text-sm text-mute">
        Can’t find something?{" "}
        <Link href="/request" className="font-semibold text-acc underline">
          Request an item
        </Link>{" "}
        and we’ll compare it at 3 shops for you.
      </p>


      <h2 className="sec-title">Shop by category</h2>
      <p className="mb-3 text-[15px] text-mute">Tap a category to pick a price range, or see all of it.</p>
      <CategoryFlipTiles />
    </>
  );
}

async function AccountDeleted({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { account } = await searchParams;
  if (account !== "deleted") return null;
  return (
    <p role="status" className="mt-5 rounded-[4px] border border-line bg-card p-3 text-warm">
      Your account and personal data have been deleted. Thanks for trying Cometcart.
    </p>
  );
}

/** How many products the price-gap card turns through. */
const GAPS = 4;

/** The products in the price-gap card: the biggest real savings (identical products only). */
function gapProducts(catalogue: Product[]): Product[] {
  return catalogue
    .filter((p) => badgeSaving(p) != null)
    .sort((a, b) => saving(b) - saving(a))
    .slice(0, GAPS);
}

/**
 * "Biggest price gaps right now": the Discover products with the biggest real saving
 * (identical products only), each with its shops cheapest first.
 */
async function PriceGaps() {
  await connection();
  const gaps: PriceGap[] = gapProducts(await getCatalogue()).map((p) => ({
      id: p.id,
      name: withoutBrackets(p.name),
      href: p.href ?? `/product/${p.id}`,
      save: formatRand(saving(p)),
      rows: [...p.offers]
        .sort((a, b) => a.priceZar - b.priceZar)
        .slice(0, 3)
        .map((o) => ({ shop: shopLabel(o.shop).name, note: shopLabel(o.shop).note, price: formatRand(o.priceZar) })),
    }));
  if (!gaps.length) return null;
  return <PriceGapCard gaps={gaps} />;
}

/** "24 South African shops compared": every shop's name drifting past, linked to the shops page. */
async function ShopStrip() {
  await connection(); // always today's shops
  const shops = shopsInCatalogue(await getCatalogue());
  if (!shops.length) return null;
  const names = shops.map((s) => s.name);
  return (
    <section aria-labelledby="shop-strip-title" className="mb-2">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="shop-strip-title" className="text-[15px] text-soft">
          Comparing prices at <strong className="text-[19px] text-ink">{shops.length}</strong> South African shops
        </h2>
        <Link href="/shops" className="text-sm font-semibold text-acc underline">
          See all shops
        </Link>
      </div>
      <div className="shop-strip-wrap overflow-hidden border-y border-[rgba(236,243,255,.14)] py-3">
        <ul className="shop-strip flex w-max gap-10 whitespace-nowrap font-display text-[23px] font-semibold text-[rgba(241,239,255,.85)] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:gap-x-6 motion-reduce:gap-y-1 motion-reduce:whitespace-normal">
          {names.map((n) => (
            <li key={n}>
              <Link href={`/discover?shop=${encodeURIComponent(n)}`} className="hover:text-acc">
                {n}
              </Link>
            </li>
          ))}
          {/* A second copy so the strip loops without a gap; hidden from screen readers and keyboards. */}
          {names.map((n) => (
            <li key={n + "-again"} aria-hidden="true" className="motion-reduce:hidden">
              <Link href={`/discover?shop=${encodeURIComponent(n)}`} tabIndex={-1} className="hover:text-acc">
                {n}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
