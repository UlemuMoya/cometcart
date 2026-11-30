"use server";

import { supabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type BrowserSubscription = { endpoint: string; keys: { p256dh: string; auth: string } };

/** Remembers this phone or browser so price-drop notifications can reach it. */
export async function savePushSubscription(sub: BrowserSubscription): Promise<{ ok: true } | { error: string }> {
  if (!supabaseConfigured) return { error: "Notifications aren’t connected yet." };
  if (!/^https:\/\//.test(sub?.endpoint ?? "") || !sub.keys?.p256dh || !sub.keys?.auth)
    return { error: "This browser didn’t give a notification address. Please try again." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Please sign in first." };
  const { error } = await supabase.rpc("save_push_subscription", {
    sub_endpoint: sub.endpoint,
    sub_p256dh: sub.keys.p256dh,
    sub_auth: sub.keys.auth,
  });
  return error ? { error: "Couldn’t switch notifications on. Please try again." } : { ok: true };
}

/** Forgets this phone or browser: no more notifications to it. */
export async function removePushSubscription(endpoint: string): Promise<void> {
  if (!supabaseConfigured) return;
  const supabase = await createClient();
  // Row-level security only lets people remove their own.
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
}

/** "Alert me if the price drops" on a product page: follow this product's price. */
export async function watchProduct(productId: string): Promise<{ ok: true } | { error: string }> {
  if (!supabaseConfigured) return { error: "Price alerts aren’t connected yet." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Please sign in first." };
  // Row-level security only lets people add alerts for themselves.
  const { error } = await supabase
    .from("price_watches")
    .upsert({ user_id: data.user.id, product_id: productId }, { onConflict: "user_id,product_id", ignoreDuplicates: true });
  return error ? { error: "Couldn’t switch price alerts on for this product. Please try again." } : { ok: true };
}

/** Stop price-drop alerts for this product. Saving it to a wishlist still gives alerts. */
export async function unwatchProduct(productId: string): Promise<{ ok: true } | { error: string }> {
  if (!supabaseConfigured) return { error: "Price alerts aren’t connected yet." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Please sign in first." };
  const { error } = await supabase.from("price_watches").delete().eq("user_id", data.user.id).eq("product_id", productId);
  return error ? { error: "Couldn’t switch price alerts off. Please try again." } : { ok: true };
}

/** Whether the signed-in person has price alerts on for this product. False if signed out. */
export async function isWatching(productId: string): Promise<boolean> {
  if (!supabaseConfigured) return false;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return false;
  const { data: row } = await supabase
    .from("price_watches")
    .select("product_id")
    .eq("user_id", data.user.id)
    .eq("product_id", productId)
    .maybeSingle();
  return !!row;
}
