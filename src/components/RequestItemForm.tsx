"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/auth-actions";
import { requestItem } from "@/lib/request-actions";

const field = "w-full rounded-[3px] border border-line bg-bg px-3 py-2.5 text-ink placeholder:text-mute";

/**
 * "Request an item": for anything Cometcart doesn't have yet. We look for it at 3 shops
 * and add it to Discover. `what` prefills the box, for example with what someone searched for.
 */
export function RequestItemForm({ what = "", compact = false }: { what?: string; compact?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestItem, {});
  if (state.message)
    return (
      <p role="status" className="rounded-[4px] border border-edge bg-card p-3 text-warm">
        {state.message}
      </p>
    );

  return (
    <form action={action} className="grid max-w-[560px] gap-3 rounded-[4px] border border-edge bg-card p-4">
      {!compact && (
        <p className="text-sm text-soft">
          Can’t find it? Tell us what you’re looking for and we’ll find it at 3 shops and add it to Discover, usually within a day.
        </p>
      )}
      <label className="grid gap-1">
        <span className="text-sm font-semibold">What are you looking for?</span>
        <input name="what" required minLength={2} maxLength={200} defaultValue={what} placeholder="e.g. white sneakers, size 6" className={field} />
      </label>
      <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
        <label className="grid gap-1">
          <span className="text-sm">
            A link to it <span className="text-mute">(optional)</span>
          </span>
          <input name="link" type="url" inputMode="url" maxLength={1000} placeholder="https://" className={field} />
        </label>
        <label className="grid gap-1">
          <span className="text-sm">
            Budget <span className="text-mute">(optional)</span>
          </span>
          <input name="budget" inputMode="decimal" maxLength={12} placeholder="R" className={field} />
        </label>
      </div>
      {/* Hidden from people; bots tend to fill it in. */}
      <input name="nickname" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state.error && (
        <p role="alert" className="text-sm text-bad">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-grad w-fit rounded-[3px] px-[18px] py-3 font-semibold text-white">
        {pending ? "Sending…" : "Request it"}
      </button>
    </form>
  );
}
