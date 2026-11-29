import { supabaseConfigured } from "@/lib/supabase/config";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export type ItemRequest = {
  id: string;
  what: string;
  link: string | null;
  budget: number | null;
  status: "open" | "added" | "not_found";
  productId: string | null;
  reply: string | null;
  createdAt: string;
  mine: boolean;
};

type Row = {
  id: string;
  what: string;
  link: string | null;
  budget_zar: number | string | null;
  status: ItemRequest["status"];
  product_id: string | null;
  reply: string | null;
  created_at: string;
  user_id: string | null;
};

const toRequest = (r: Row, me?: string): ItemRequest => ({
  id: r.id,
  what: r.what,
  link: r.link,
  budget: r.budget_zar == null ? null : Number(r.budget_zar),
  status: r.status,
  productId: r.product_id,
  reply: r.reply,
  createdAt: r.created_at,
  mine: !!me && r.user_id === me,
});

const COLUMNS = "id, what, link, budget_zar, status, product_id, reply, created_at, user_id";

/** The signed-in person's own requests, newest first. */
export async function getMyRequests(): Promise<ItemRequest[]> {
  if (!supabaseConfigured) return [];
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("item_requests")
    .select(COLUMNS)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  return ((data ?? []) as Row[]).map((r) => toRequest(r, user.id));
}

/** Owner view: every request, open ones first (oldest first, so nobody waits too long). */
export async function getAllRequests(): Promise<ItemRequest[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("item_requests").select(COLUMNS).order("created_at", { ascending: true }).limit(500);
  const all = ((data ?? []) as Row[]).map((r) => toRequest(r));
  return [...all.filter((r) => r.status === "open"), ...all.filter((r) => r.status !== "open").reverse()];
}
