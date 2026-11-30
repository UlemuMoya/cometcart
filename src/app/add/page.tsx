import Link from "next/link";
import { Suspense } from "react";
import { AddProductForm } from "@/components/AddProductForm";
import { PageIntro } from "@/components/PageIntro";
import { getProduct } from "@/lib/catalogue";
import { formatRand } from "@/lib/format";
import { getCurrentUser, isOwner } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add a product",
  description: "Add a product to Discover from a shop’s link, or add another shop’s price to a comparison.",
  robots: { index: false, follow: true },
};

export default function AddProductPage(props: PageProps<"/add">) {
  return (
    <section>
      <PageIntro
        title="Add a product"
        intro="Paste a shop’s product link to add it to Discover, or to add that shop’s price to a comparison."
      />
      <Suspense fallback={<p className="text-mute">Loading…</p>}>
        <AddOrSignIn searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function AddOrSignIn({ searchParams }: Pick<PageProps<"/add">, "searchParams">) {
  const user = await getCurrentUser();
  if (!user)
    return (
      <div className="max-w-[460px] rounded-[4px] border border-line bg-card p-4">
        <p>Can’t find a product on Cometcart? <Link href="/request" className="text-acc underline">Request an item</Link> and we’ll add it, compared at 3 shops.</p>
        <p className="mt-3 text-sm text-mute">Adding products is for the site owner. Sign in if that’s you.</p>
        <p className="mt-2">
          <Link href="/sign-in" className="text-acc underline">
            Sign in
          </Link>
        </p>
      </div>
    );

  // Adding products is how the owner fills Discover. Shoppers ask for missing items instead.
  // (Anything a shopper added earlier stays in their wishlist; only adding new ones is closed.)
  const owner = await isOwner(user.id);
  if (!owner)
    return (
      <div className="max-w-[460px] rounded-[4px] border border-line bg-card p-4">
        <p>Can’t find a product on Cometcart? Tell us what you’re after and we’ll add it, compared at 3 shops.</p>
        <p className="mt-3">
          <Link href="/request" className="text-acc underline">
            Request an item
          </Link>
        </p>
      </div>
    );

  // Opened from a product page's "Add another shop's price".
  const { product: productParam } = await searchParams;
  const id = typeof productParam === "string" && UUID.test(productParam) ? productParam : null;
  const product = id ? await getProduct(id) : null;
  const forProduct =
    product && product.offers.length
      ? {
          id: product.id,
          name: product.name,
          image: product.image ?? null,
          summary: `from ${formatRand(product.offers[0].priceZar)} · ${product.offers.length} shop${product.offers.length > 1 ? "s" : ""}`,
        }
      : undefined;

  return (
    <>
      {owner && (
        <p className="mb-4 text-sm text-mute">
          Owner:{" "}
          <Link href="/manage" className="text-acc underline">
            Manage Discover
          </Link>{" "}
          to edit, change photos or remove products.
        </p>
      )}
      <AddProductForm key={forProduct?.id ?? "new"} forProduct={forProduct} owner={owner} />
    </>
  );
}
