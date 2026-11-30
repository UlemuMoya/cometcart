import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { PageIntro } from "@/components/PageIntro";
import { PriceAlertsSwitch } from "@/components/PriceAlertsSwitch";
import { ProductCard } from "@/components/ProductCard";
import { ShareButtons } from "@/components/ShareButtons";
import { AddAllToRegistryForm } from "@/components/RegistryForms";
import { DeleteWishlistButton, RenameForm } from "@/components/WishlistTools";
import { getMyFinds, getProducts } from "@/lib/catalogue";
import type { Product } from "@/lib/types";
import { getMyRegistries } from "@/lib/registry";
import { getMyWishlist } from "@/lib/wishlist";
import { newShareLink, setPublic } from "@/lib/wishlist-actions";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your wishlist",
  description: "Products from any shop, in one place, with a link you can share.",
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return (
    <section>
      <PageIntro
        title="Your wishlist"
        intro="Products from any shop, in one place: ones you’ve saved from Discover and ones you’ve added from shop links."
      />
      <Suspense fallback={<p className="text-mute">Loading your wishlist…</p>}>
        <MyWishlist />
      </Suspense>
    </section>
  );
}

const ghostClass = "rounded-[3px] border border-line px-[18px] py-3 font-semibold hover:border-mute";

function ItemGrid({ items, registries }: { items: Product[]; registries?: { id: string; name: string }[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5">
      {items.map((p, i) => (
        <ProductCard key={p.id} index={i} product={p} saved registries={registries} />
      ))}
    </div>
  );
}

async function MyWishlist() {
  const list = await getMyWishlist();
  if (list === undefined)
    return (
      <div className="max-w-[460px] rounded-[4px] border border-line bg-card p-4">
        <p>Sign in to save products and share your wishlist.</p>
        <p className="mt-3 flex gap-4">
          <Link href="/sign-in?next=/wishlist" className="text-acc underline">
            Sign in
          </Link>
          <Link href="/sign-up" className="text-acc underline">
            Create an account
          </Link>
        </p>
      </div>
    );

  // Products saved from Discover, plus products you added from shop links (only you see those).
  const [saved, finds, myRegistries] = await Promise.all([getProducts(list?.productIds ?? []), getMyFinds(), getMyRegistries()]);
  const registries = myRegistries.map((r) => ({ id: r.id, name: r.name }));
  const items = [...finds, ...saved.filter((p) => p.listed)];

  if (!items.length)
    return (
      <p className="py-6 text-mute">
        Nothing saved yet. Tap “♡ Save to wishlist” on any product in{" "}
        <Link href="/discover" className="text-acc underline">
          Discover
        </Link>{" "}
        and it appears here. Can’t find something?{" "}
        <Link href="/request" className="text-acc underline">
          Request an item
        </Link>
        .
      </p>
    );

  if (!list)
    return (
      <>
        <ItemGrid items={items} registries={registries} />
        <p className="mt-6 text-mute">Save a product from Discover to get a link you can share.</p>
      </>
    );

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const shareUrl = `${origin}/w/${list.shareCode}`;

  return (
    <>
      <h2 className="mb-1 font-display text-3xl font-medium">{list.name}</h2>
      <p className="mb-3 text-sm text-mute">
        {items.length} saved · {list.isPublic ? "Public" : "Private"}
      </p>
      {/* Sharing at the top, where people look for it. */}
      <div className="mb-5 grid gap-2 rounded-[4px] border border-line bg-card p-3">
        <p className="text-sm text-mute">
          <strong className="text-ink">Share your wishlist.</strong> Anyone with the link can see it but can’t change it.
          Items marked “Only you can see this” stay private.
        </p>
        <ShareButtons url={shareUrl} title={list.name} text={`${list.name} on Cometcart:`} primary />
      </div>
      {/* Gift registries live here, inside Wishlist, rather than in the menu. */}
      <div className="mb-5 grid gap-2 rounded-[4px] border border-line bg-card p-3">
        <p className="text-sm text-mute">
          <strong className="text-ink">Gift registries.</strong>{" "}
          {registries.length > 0
            ? `You have ${registries.length} gift registr${registries.length === 1 ? "y" : "ies"}. Guests can reserve gifts so nobody doubles up.`
            : "Planning a birthday, wedding or baby shower? Turn saved items into a registry guests can reserve gifts from."}{" "}
          <Link href="/registry" className="text-acc underline">
            {registries.length > 0 ? "Open your registries" : "Create a gift registry"}
          </Link>
        </p>
        {registries.length > 0 && <AddAllToRegistryForm productIds={items.map((p) => p.id)} registries={registries} />}
      </div>
      <ItemGrid items={items} registries={registries} />

      <h2 className="sec-title">Settings</h2>
      <div className="grid gap-6">
        <PriceAlertsSwitch />

        <RenameForm wishlistId={list.id} name={list.name} />

        <form action={newShareLink} className="grid max-w-[560px] gap-2">
          <input type="hidden" name="wishlistId" value={list.id} />
          <p>
            <strong>Share link.</strong>{" "}
            <span className="text-mute">Sent it to someone by mistake? Make a new link and the old one stops working.</span>
          </p>
          <button type="submit" className={`${ghostClass} w-fit`}>
            Make a new link
          </button>
        </form>

        <form action={setPublic} className="grid max-w-[560px] gap-2">
          <input type="hidden" name="wishlistId" value={list.id} />
          <input type="hidden" name="public" value={String(!list.isPublic)} />
          <p>
            <strong>{list.isPublic ? "Public" : "Private"}.</strong>{" "}
            <span className="text-mute">
              {list.isPublic
                ? "Anyone on Cometcart may see it, even without the link."
                : "Only you, and people you send the link to, can see it."}
            </span>
          </p>
          <button type="submit" className={`${ghostClass} w-fit`}>
            {list.isPublic ? "Make it private" : "Make it public"}
          </button>
        </form>

        <DeleteWishlistButton wishlistId={list.id} />
      </div>
    </>
  );
}
