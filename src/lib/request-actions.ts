"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/auth-actions";
import { supabaseConfigured } from "@/lib/supabase/config";
import { createClient, isOwner } from "@/lib/supabase/server";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function text(form: FormData, key: string, max: number) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

/** What to say when the database turns a request away (see migration 0018). */
function limitMessage(reason: string, signedIn: boolean): string {
  if (reason.includes("cometcart:duplicate"))
    return "You’ve already asked for this today, so we’re on it. No need to send it again.";
  if (reason.includes("cometcart:too_many"))
    return "You’ve sent quite a few requests this hour. Please try again a bit later.";
  if (reason.includes("cometcart:busy"))
    return signedIn
      ? "Lots of requests right now. Please try again a bit later."
      : "Lots of requests right now. Please try again a bit later, or sign in to send yours.";
  return "Couldn’t send your request. Please try again.";
}

/** "Request an item": anyone can ask for something Cometcart doesn't have yet. */
export async function requestItem(_prev: FormState, form: FormData): Promise<FormState> {
  if (!supabaseConfigured) return { error: "Requests aren’t switched on yet." };
  if (text(form, "nickname", 100)) return { message: "Thanks! We’ll look for it at 3 shops." }; // hidden field only bots fill in
  const what = text(form, "what", 200);
  const link = text(form, "link", 1000);
  const budgetText = text(form, "budget", 12).replace(/[^\d.]/g, "");
  const budget = budgetText ? Number(budgetText) : null;

  if (what.length < 2) return { error: "Please say what you’re looking for, for example “white sneakers size 6”." };
  if (link && !/^https?:\/\/\S+$/i.test(link)) return { error: "That link doesn’t look right. It should start with https://" };
  if (budget !== null && !(budget > 0)) return { error: "Please give your budget as a number of rand, or leave it empty." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  // No .select() afterwards: people who aren't signed in may add a request but not read one back.
  const { error } = await supabase
    .from("item_requests")
    .insert({ what, link: link || null, budget_zar: budget, user_id: data.user?.id ?? null });
  if (error) return { error: limitMessage(error.message, !!data.user) };
  return {
    message: data.user
      ? "Thanks! We’ll look for it at 3 shops. You can follow it under Your requests."
      : "Thanks! We’ll look for it at 3 shops. Sign in next time to follow your requests.",
  };
}

/** Owner only: mark a request as added (with the Discover product) or not found, with a short reply. */
export async function answerRequest(form: FormData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user || !(await isOwner(data.user.id))) redirect("/");

  const id = text(form, "requestId", 36);
  const status = text(form, "status", 20);
  if (!UUID.test(id) || !["added", "not_found", "open"].includes(status)) return;
  // Accepts a product page link or a bare id.
  const productId = text(form, "product", 300).match(UUID)?.[0] ?? null;
  const reply = text(form, "reply", 300) || null;

  await supabase
    .from("item_requests")
    .update({ status, product_id: status === "added" ? productId : null, reply, updated_at: new Date().toISOString() })
    .eq("id", id);
  refresh();
}

/** Owner only: remove spam or a duplicate. */
export async function deleteRequest(form: FormData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user || !(await isOwner(data.user.id))) redirect("/");
  const id = text(form, "requestId", 36);
  if (UUID.test(id)) await supabase.from("item_requests").delete().eq("id", id);
  refresh();
}
