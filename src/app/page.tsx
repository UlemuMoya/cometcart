import { CategoryFlipTiles } from "@/components/CategoryFlipTiles";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORY_GROUPS } from "@/lib/categories";
import { SearchBar } from "@/components/SearchBar";
import { getCatalogue, getTrending } from "@/lib/catalogue";
import { getMyWishlist } from "@/lib/wishlist";
import type { Metadata } from "next";
import { addedWithin, badgeSaving, saving } from "@/lib/sort";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const STEPS = [
  {
    title: "Search",
    text: "Describe what you want in your own words, like “air fryer under R1500”, or browse by category.",
  },
  {
    title: "Compare",
    text: "See the same product at different shops, cheapest first, with the date each price was checked.",
  },
  {
    title: "Save and share",
    text: "Keep favourites in your wishlist, share it on WhatsApp, or turn it into a gift registry.",
  },
];

export default function Home(props: PageProps<"/">) {
  return (
    <>
      <Suspense>
        <AccountDeleted searchParams={props.searchParams} />
      </Suspense>
      <section className="mast mb-3.5 mt-[22px] rounded-[6px] px-6 py-[30px]">
        <h1 className="mb-2 mt-1.5 font-display text-[clamp(38px,7vw,64px)] font-medium leading-none">
          Find anything. Compare every price. Save what you love.
        </h1>
        <p className="max-w-[62ch] text-soft">
          Cometcart is a free price-comparison site for South African shoppers. Find a product once and
          see what different shops charge for it, side by side, so you never pay more than you need to.
        </p>
        {/* How it works, in three steps. */}
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="rounded-[4px] border border-[rgba(236,243,255,.14)] bg-[rgba(5,11,36,.45)] p-4"
            >
              <span className="font-display text-[15px] font-semibold text-warm">Step {i + 1}</span>
              <h2 className="mt-0.5 font-display text-[26px] font-semibold leading-tight">{step.title}</h2>
              <p className="mt-1 text-sm text-soft">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-soft">
          Cometcart doesn’t sell anything. When you’re ready, you buy straight from the shop.
        </p>
      </section>

      <SearchBar />
      <p className="-mt-1 mb-2 text-sm text-mute">
        Can’t find something?{" "}
        <Link href="/request" className="font-semibold text-acc underline">
          Request an item
        </Link>{" "}
        and we’ll compare it at 3 shops for you.
      </p>

      <Suspense
        fallback={
          <>
            <h2 className="sec-title">Top picks today</h2>
            <div className="h-[300px] animate-pulse rounded-[10px] bg-card motion-reduce:animate-none" />
          </>
        }
      >
        <TopPicks />
      </Suspense>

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

const NEW_DAYS = 7;
/** Just the top few, to keep the home page clean; Discover has the rest. */
const PICKS = 4;

/**
 * The best few products in each group (Fashion, Home, Beauty, Tech), each with a See all link.
 * In each group:
 * biggest saving first (identical products only, so the saving is real), then what's trending,
 * topped up with the newest. Cards are labelled "Trending" (most saved and visited in the last
 * 30 days) or "New" (added this week). Phones show 2 per group to keep the page short.
 * A group with no products is left out.
 */
async function TopPicks() {
  const [catalogue, wishlist] = await Promise.all([getCatalogue(), getMyWishlist()]);
  if (!catalogue.length) return null;
  const found = await getTrending(catalogue);
  const trending = new Set(found.length >= 3 ? found : []);
  const saved = new Set(wishlist?.productIds ?? []);
  const label = (p: Product) => (trending.has(p) ? "Trending" : addedWithin(p, NEW_DAYS) ? "New" : undefined);

  const pick = (list: Product[]) => {
    const best = list
      .filter((p) => badgeSaving(p) != null || trending.has(p))
      .sort((a, b) => saving(b) - saving(a));
    // catalogue is newest first, so the top-up is the newest products.
    return [...new Set([...best, ...list])].slice(0, PICKS);
  };
  const sections = CATEGORY_GROUPS.map((g) => ({
    name: g.name,
    picks: pick(catalogue.filter((p) => (g.categories as readonly string[]).includes(p.category))),
  })).filter((g) => g.picks.length);

  return (
    <>
      <h2 className="sec-title">Top picks today</h2>
      <p className="-mt-2 mb-1 text-sm text-mute">
        Biggest savings first in each group, plus what shoppers are saving and visiting.
      </p>
      {sections.map((g) => (
        <section key={g.name} aria-labelledby={`picks-${g.name}`} className="mt-6">
          <div className="mb-2.5 flex items-baseline justify-between gap-3">
            <h3 id={`picks-${g.name}`} className="font-display text-[26px] font-semibold leading-tight">
              {g.name}
            </h3>
            <Link href={`/discover?group=${g.name}`} className="text-sm font-semibold text-acc underline">
              See all<span className="sr-only"> {g.name}</span>
            </Link>
          </div>
          {/* Phones: two cards side by side. Wider screens: a row of up to 4. */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {g.picks.map((p, i) => (
              <div key={p.id} className={i >= 2 ? "max-md:hidden" : undefined}>
                <ProductCard index={i} product={p} badge={label(p)} saved={wishlist === undefined ? false : saved.has(p.id)} />
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-4 text-[13px] text-mute">Trending: most saved and visited in the last 30 days. New: added this week.</p>
    </>
  );
}
