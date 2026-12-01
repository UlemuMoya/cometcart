-- Spam protection for the two forms anyone can fill in: "Request an item" and
-- "List your shop". Real shoppers never get near these limits; a bot flooding
-- the forms is turned away. The owner (admins) is never limited.
-- Run once in the Supabase SQL Editor. It only adds checks: no existing data changes.

-------------------------------------------------------------------------------
-- "Request an item"
--   * a signed-in shopper: at most 5 requests an hour
--   * everyone not signed in, together: at most 30 requests an hour
--   * the same words from the same person (or anonymously) only once a day
-------------------------------------------------------------------------------
create or replace function private.limit_item_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    return new;
  end if;

  if exists (
    select 1 from public.item_requests r
    where r.created_at > now() - interval '1 day'
      and r.user_id is not distinct from new.user_id
      and lower(btrim(r.what)) = lower(btrim(new.what))
  ) then
    raise exception 'cometcart:duplicate';
  end if;

  if new.user_id is not null then
    if (select count(*) from public.item_requests r
        where r.user_id = new.user_id and r.created_at > now() - interval '1 hour') >= 5 then
      raise exception 'cometcart:too_many';
    end if;
  elsif (select count(*) from public.item_requests r
         where r.user_id is null and r.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'cometcart:busy';
  end if;

  return new;
end;
$$;

drop trigger if exists limit_item_requests on public.item_requests;
create trigger limit_item_requests
  before insert on public.item_requests
  for each row execute function private.limit_item_requests();

-------------------------------------------------------------------------------
-- "List your shop"
--   * at most 10 applications an hour in total
--   * the same email address only once a day
-------------------------------------------------------------------------------
create or replace function private.limit_shop_applications()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    return new;
  end if;

  if exists (
    select 1 from public.shops s
    where s.created_at > now() - interval '1 day'
      and lower(btrim(s.contact_email)) = lower(btrim(new.contact_email))
  ) then
    raise exception 'cometcart:duplicate';
  end if;

  if (select count(*) from public.shops s where s.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'cometcart:busy';
  end if;

  return new;
end;
$$;

drop trigger if exists limit_shop_applications on public.shops;
create trigger limit_shop_applications
  before insert on public.shops
  for each row execute function private.limit_shop_applications();

-- Only the triggers run these; nobody calls them directly.
revoke execute on function private.limit_item_requests() from public;
revoke execute on function private.limit_shop_applications() from public;
