import { CategoryFlipTiles } from "@/components/CategoryFlipTiles";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { getCatalogue, getTrending } from "@/lib/catalogue";
import { getMyWishlist } from "@/lib/wishlist";
import type { Metadata } from "next";
import { addedWithin, badgeSaving, saving } from "@/lib/sort";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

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
        <p className="text-soft">
          Search any product in your own words, compare prices from different shops side by side,
          and keep a wishlist you can share.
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

/**
 * One row instead of two: where comparing shops saves the most, plus what's trending.
 * Biggest saving first (identical products only, so the saving is real), each card labelled
 * "Trending" (most saved and visited in the last 30 days) or "New" (added this week).
 * A young catalogue with no savings or trends yet shows the newest products instead.
 */
async function TopPicks() {
  const [catalogue, wishlist] = await Promise.all([getCatalogue(), getMyWishlist()]);
  const found = await getTrending(catalogue);
  const trending = new Set(found.length >= 3 ? found.slice(0, 8) : []);
  const deals = catalogue.filter((p) => badgeSaving(p) != null);
  const picks = [...new Set([...deals, ...trending])].sort((a, b) => saving(b) - saving(a)).slice(0, 8);
  const shown = picks.length ? picks : catalogue.slice(0, 8);
  if (!shown.length) return null;

  const label = (p: Product) => (trending.has(p) ? "Trending" : addedWithin(p, NEW_DAYS) ? "New" : undefined);
  const saved = new Set(wishlist?.productIds ?? []);

  return (
    <>
      <h2 className="sec-title">Top picks today</h2>
      <p className="-mt-2 mb-3 text-sm text-mute">Biggest savings first, plus what shoppers are saving and visiting.</p>
      <div className="flex gap-3.5 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {shown.map((p, i) => (
          <div key={p.id} className="w-[230px] flex-none">
            <ProductCard index={i} product={p} badge={label(p)} saved={wishlist === undefined ? false : saved.has(p.id)} />
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-[13px] text-mute">
        Trending: most saved and visited in the last 30 days. New: added this week.{" "}
        <Link href="/discover" className="text-acc underline">
          See everything
        </Link>
      </p>
    </>
  );
}
