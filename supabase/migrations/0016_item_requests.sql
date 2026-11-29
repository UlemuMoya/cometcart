-- "Request an item": shoppers ask for something Cometcart doesn't have yet.
-- The daily update (and the owner) reads open requests on /manage/requests, adds the
-- product to Discover with 3 shop prices, then marks the request as added or not found.
-- Run once in the Supabase SQL Editor.

create table if not exists public.item_requests (
  id          uuid primary key default gen_random_uuid(),
  -- Null when the person wasn't signed in. No name, email or address is kept (POPIA).
  user_id     uuid references public.users (id) on delete set null,
  what        text not null check (char_length(what) between 2 and 200),
  link        text check (link is null or (char_length(link) <= 1000 and link ~* '^https?://')),
  budget_zar  numeric(10, 2) check (budget_zar is null or budget_zar > 0),
  status      text not null default 'open' check (status in ('open', 'added', 'not_found')),
  product_id  uuid references public.products (id) on delete set null,
  reply       text check (reply is null or char_length(reply) <= 300),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists item_requests_open on public.item_requests (created_at) where status = 'open';

alter table public.item_requests enable row level security;

-- Anyone can ask, as themselves or anonymously.
create policy "Anyone can request an item"
  on public.item_requests for insert to anon, authenticated
  with check (
    status = 'open' and product_id is null and reply is null
    and (user_id is null or user_id = auth.uid())
  );

-- People see their own requests (to follow them); the owner sees all.
create policy "People see their own requests, the owner sees all"
  on public.item_requests for select to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Only the owner marks requests as added or not found, or deletes spam.
create policy "The owner updates requests"
  on public.item_requests for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

create policy "The owner deletes requests"
  on public.item_requests for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));
