import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageIntro } from "@/components/PageIntro";
import { formatRand } from "@/lib/format";
import { answerRequest, deleteRequest } from "@/lib/request-actions";
import { getAllRequests, type ItemRequest } from "@/lib/requests";
import { getCurrentUser, isOwner } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Item requests", robots: { index: false, follow: false } };

// Owner only. The daily update works through the open requests here:
// find the item at 3 shops, add it with Add a product (ticking "Put it in Discover"),
// then mark the request "Added" with the new product's link, or "Couldn't find it".
export default function RequestsPage() {
  return (
    <section>
      <PageIntro
        title="Item requests"
        intro="Owner only. What shoppers have asked for. Add each one to Discover with 3 shop prices, then mark it added (paste the product’s link) or not found, with a short note the shopper will see."
      />
      <Suspense fallback={<p className="text-mute">Loading…</p>}>
        <Requests />
      </Suspense>
    </section>
  );
}

const field = "min-w-0 rounded-[3px] border border-line bg-bg px-2.5 py-2 text-sm text-ink placeholder:text-mute";
const ghost = "rounded-[3px] border border-line px-3 py-2 text-sm font-semibold hover:border-mute";

async function Requests() {
  const user = await getCurrentUser();
  if (!user || !(await isOwner(user.id))) notFound();
  const requests = await getAllRequests();
  const open = requests.filter((r) => r.status === "open");
  const done = requests.filter((r) => r.status !== "open");

  return (
    <>
      <p className="mb-4 text-mute">
        <strong className="text-ink" data-open-count={open.length}>
          {open.length} open
        </strong>{" "}
        · {done.length} answered ·{" "}
        <Link href="/manage" className="text-acc underline">
          Manage Discover
        </Link>
      </p>
      {open.length ? (
        <ul className="grid gap-3">
          {open.map((r) => (
            <OpenRequest key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className="text-mute">No open requests.</p>
      )}

      {done.length > 0 && (
        <>
          <h2 className="sec-title">Answered</h2>
          <ul className="grid gap-2">
            {done.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[4px] border border-line bg-card p-3 text-sm">
                <strong>{r.what}</strong>
                <span className={r.status === "added" ? "text-warm" : "text-warn"}>{r.status === "added" ? "Added" : "Not found"}</span>
                {r.productId && (
                  <Link href={`/product/${r.productId}`} className="text-acc underline">
                    Product
                  </Link>
                )}
                {r.reply && <span className="text-mute">“{r.reply}”</span>}
                <form action={answerRequest} className="ml-auto">
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="status" value="open" />
                  <button type="submit" className="text-acc underline">
                    Reopen
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function OpenRequest({ r }: { r: ItemRequest }) {
  return (
    <li className="grid gap-2 rounded-[4px] border border-edge bg-card p-4" data-request-id={r.id}>
      <p className="font-semibold" data-what>
        {r.what}
      </p>
      <p className="text-sm text-mute">
        Asked {new Date(r.createdAt).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })}
        {r.budget ? ` · budget ${formatRand(r.budget)}` : ""}
        {r.link && (
          <>
            {" · "}
            <a href={r.link} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-acc underline" data-link>
              their link
            </a>
          </>
        )}
      </p>
      <form action={answerRequest} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input type="hidden" name="requestId" value={r.id} />
        <input type="hidden" name="status" value="added" />
        <input name="product" required placeholder="Product link on Cometcart" aria-label="Cometcart product link" className={field} />
        <input name="reply" maxLength={300} placeholder="Note for the shopper (optional)" aria-label="Note for the shopper" className={field} />
        <button type="submit" className="btn-grad rounded-[3px] px-3 py-2 text-sm font-semibold text-white">
          Mark added
        </button>
      </form>
      <div className="flex flex-wrap items-center gap-2">
        <form action={answerRequest} className="flex flex-1 flex-wrap gap-2">
          <input type="hidden" name="requestId" value={r.id} />
          <input type="hidden" name="status" value="not_found" />
          <input
            name="reply"
            maxLength={300}
            defaultValue="We couldn’t find this at 3 South African shops yet. We’ll keep looking."
            aria-label="Reason it couldn't be found"
            className={`${field} flex-1`}
          />
          <button type="submit" className={ghost}>
            Couldn’t find it
          </button>
        </form>
        <form action={deleteRequest}>
          <input type="hidden" name="requestId" value={r.id} />
          <ConfirmButton message="Delete this request? Use this for spam or duplicates." className={ghost}>
            Delete
          </ConfirmButton>
        </form>
      </div>
    </li>
  );
}
