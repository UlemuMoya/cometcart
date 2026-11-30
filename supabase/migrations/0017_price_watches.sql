-- Price-drop alerts for any Discover product, not only ones saved to a wishlist.
-- A shopper taps "Alert me if the price drops" on a product page; the daily
-- sender (/api/price-alerts) then notifies them too.
-- Run once in the Supabase SQL Editor. It only adds: no existing data changes.

-------------------------------------------------------------------------------
-- Who wants a price-drop alert for which product.
-------------------------------------------------------------------------------
create table if not exists public.price_watches (
  user_id    uuid not null references public.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists price_watches_product_id_idx on public.price_watches (product_id);

alter table public.price_watches enable row level security;

drop policy if exists "People manage their own price alerts" on public.price_watches;
create policy "People manage their own price alerts"
  on public.price_watches for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-------------------------------------------------------------------------------
-- The daily list of notifications, as in 0014, now also for people who asked
-- for alerts on a product (before it dropped). One per phone per product.
-------------------------------------------------------------------------------
create or replace function public.take_price_alerts(key text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not private.alert_key_ok(key) then
    raise exception 'Not allowed';
  end if;

  with due as (
    update public.price_drops set sent_at = now()
    where sent_at is null
    returning product_id, shop_name, old_price, new_price, created_at
  ),
  still as (
    select d.* from due d
    where exists (select 1 from public.offers o
                  where o.product_id = d.product_id and o.shop_name = d.shop_name and o.price_zar = d.new_price)
  ),
  best as (
    select distinct on (product_id) * from still order by product_id, new_price, created_at desc
  ),
  savers as (
    -- Saved to a wishlist before the drop (as before)…
    select w.owner_id as user_id, b.product_id, b.shop_name, b.old_price, b.new_price
    from best b
    join public.wishlist_items i on i.product_id = b.product_id and i.saved_at < b.created_at
    join public.wishlists w on w.id = i.wishlist_id and w.kind = 'wishlist'
    union
    -- …or asked for alerts on it before the drop. "union" removes doubles.
    select pw.user_id, b.product_id, b.shop_name, b.old_price, b.new_price
    from best b
    join public.price_watches pw on pw.product_id = b.product_id and pw.created_at < b.created_at
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
    'product_id', v.product_id, 'name', p.name, 'shop', v.shop_name,
    'old_price', v.old_price, 'new_price', v.new_price)), '[]'::jsonb)
  into result
  from savers v
  join public.push_subscriptions s on s.user_id = v.user_id
  join public.products p on p.id = v.product_id;

  return result;
end;
$$;

revoke execute on function public.take_price_alerts(text) from public;
grant execute on function public.take_price_alerts(text) to anon, authenticated;
