import Link from "next/link";
import { Suspense } from "react";
import { PageIntro } from "@/components/PageIntro";
import { RequestItemForm } from "@/components/RequestItemForm";
import { formatRand } from "@/lib/format";
import { getMyRequests, type ItemRequest } from "@/lib/requests";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request an item",
  description: "Can’t find something on Cometcart? Ask for it and we’ll compare it at 3 shops.",
};

export default function RequestPage(props: PageProps<"/request">) {
  return (
    <section>
      <PageIntro
        title="Request an item"
        intro="Looking for something Cometcart doesn’t have yet? Tell us, and we’ll find it at 3 shops and add it to Discover so you can compare prices."
      />
      <Suspense fallback={<RequestItemForm />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
      <Suspense>
        <MyRequests />
      </Suspense>
    </section>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/request">, "searchParams">) {
  const { what } = await searchParams;
  return <RequestItemForm what={typeof what === "string" ? what.slice(0, 200) : ""} />;
}

const LABEL: Record<ItemRequest["status"], string> = { open: "Looking for it", added: "Added", not_found: "Couldn’t find it" };
const PILL: Record<ItemRequest["status"], string> = {
  open: "bg-[rgba(125,211,252,.16)] text-acc",
  added: "bg-[rgba(94,234,212,.16)] text-warm",
  not_found: "bg-[rgba(252,211,77,.14)] text-warn",
};

async function MyRequests() {
  const requests = await getMyRequests();
  if (!requests.length) return null;
  return (
    <>
      <h2 className="sec-title">Your requests</h2>
      <ul className="grid max-w-[560px] gap-2">
        {requests.map((r) => (
          <li key={r.id} className="grid gap-1 rounded-[4px] border border-line bg-card p-3">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <strong>{r.what}</strong>
              <span className={`rounded-full px-2.5 py-[3px] text-xs font-bold ${PILL[r.status]}`}>{LABEL[r.status]}</span>
            </span>
            <span className="text-sm text-mute">
              Asked {new Date(r.createdAt).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })}
              {r.budget ? ` · budget ${formatRand(r.budget)}` : ""}
            </span>
            {r.reply && <span className="text-sm text-soft">{r.reply}</span>}
            {r.status === "added" && r.productId && (
              <Link href={`/product/${r.productId}`} className="w-fit text-sm text-acc underline">
                Compare prices
              </Link>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
