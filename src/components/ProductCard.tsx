import Image from "next/image";
import { CategoryTile, categoryWash, washAt } from "@/components/CategoryIcon";
import { isOwnPhoto } from "@/lib/photos";
import Link from "next/link";
import { formatRand, isStale, lowestOffer, priceNote, withoutBrackets } from "@/lib/format";
import { badgeSaving } from "@/lib/sort";
import type { Product } from "@/lib/types";
import { CardRegistryMenu } from "./RegistryForms";
import { RemoveFindButton } from "./RemoveFindButton";
import { SaveButton } from "./SaveButton";

type Props = {
  product: Product;
  badge?: string;
  /** Whether it's in the visitor's wishlist. */
  saved: boolean;
  /** Position in its row or grid, so colours follow the site-wide order. */
  index?: number;
  /** The visitor's gift registries; when given (on the Wishlist page), the card offers "Add to registry". */
  registries?: { id: string; name: string }[];
};

export function ProductCard({ product, badge, saved, index, registries }: Props) {
  const best = lowestOffer(product.offers);
  const shops = product.offers.length;
  const highest = Math.max(...product.offers.map((o) => o.priceZar));
  // Added by the visitor from a shop link: it lives only in their wishlist.
  const ownFind = product.listed === false;
  badge ??= ownFind ? "Only you can see this" : undefined;
  // Only for identical products at different shops, so the saving is real.
  const save = badgeSaving(product);

  return (
    <article className="lift @container relative flex h-full flex-col overflow-hidden rounded-[4px] border border-edge bg-card">
      {(badge || save) && (
        <span className="absolute inset-x-2 top-2 z-10 flex flex-wrap items-start gap-1">
          {/* On narrow cards with a saving, the saving badge alone, so the two don't pile up. */}
          {badge && (
            <span className={`rounded-[3px] btn-grad px-2 py-[3px] text-xs text-white ${save ? "@max-[215px]:hidden" : ""}`}>
              {badge}
            </span>
          )}
          {save && (
            <span className="rounded-full bg-warm px-2 py-[3px] text-xs font-bold text-[#04211b]">
              Save up to {formatRand(save)}
            </span>
          )}
        </span>
      )}
      <div className="relative aspect-[4/3]" style={{ background: index === undefined ? categoryWash(product.category) : washAt(index) }}>
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            unoptimized={!isOwnPhoto(product.image)}
            sizes="(max-width: 560px) 100vw, 240px"
            className="object-cover"
          />
        ) : (
          <CategoryTile category={product.category} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-3.5 pb-3.5 pt-3 @max-[215px]:px-2.5 @max-[215px]:pb-2.5">
        <h3 className="min-h-[2.6em] font-semibold">{withoutBrackets(product.name)}</h3>
        <span className="text-sm text-mute">
          {product.category} · {shops} shop{shops > 1 ? "s" : ""}
        </span>
        {/* Lowest to highest across shops, so the comparison shows at a glance. On narrow cards
            (two across on a phone) just "from" the lowest, so the price stays on one line. */}
        <span className="text-[19px] font-bold @max-[215px]:text-[17px]">
          {highest > best.priceZar && <span className="hidden font-semibold text-mute @max-[215px]:inline">from </span>}
          {formatRand(best.priceZar)}
          {highest > best.priceZar && (
            <span className="font-semibold text-mute @max-[215px]:hidden"> – {formatRand(highest)}</span>
          )}
        </span>
        <span className="text-xs text-mute">
          {withoutBrackets(priceNote(product.offers, product.similarItems))}
          {" · checked "}
          {best.checkedOn}
          {isStale(best.checkedAt) && <span className="text-warn"> · may have changed</span>}
        </span>
        <div className="mt-auto flex flex-wrap gap-2 pt-2 @max-[215px]:flex-col">
          <Link
            href={product.href ?? "/discover"}
            className="flex-1 rounded-[3px] border border-line p-2 text-center hover:border-mute"
          >
            Compare
          </Link>
          {ownFind ? (
            <RemoveFindButton
              productId={product.id}
              className="flex-1 rounded-[3px] border border-line p-2 text-center hover:border-mute"
            />
          ) : (
            <SaveButton
              productId={product.id}
              saved={saved}
              short
              className={`flex-1 rounded-[3px] border p-2 text-center ${
                saved ? "border-warm text-warm" : "border-line hover:border-mute"
              }`}
            />
          )}
          {registries && <CardRegistryMenu productId={product.id} registries={registries} />}
        </div>
      </div>
    </article>
  );
}
