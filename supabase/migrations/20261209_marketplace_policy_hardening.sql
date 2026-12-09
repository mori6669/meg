-- Database-level hardening for conversation creation and product sale state.
-- Safe to apply repeatedly. No existing records are modified.

begin;

drop policy if exists conversations_create_buyer on public.conversations;
create policy conversations_create_buyer
on public.conversations
for insert
to authenticated
with check (
  buyer_id = (select auth.uid())
  and buyer_id <> seller_id
  and exists (
    select 1
    from public.products p
    where p.id = conversations.product_id
      and p.seller_id = conversations.seller_id
      and p.status = 'active'
  )
);

create or replace function public.guard_product_sale_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'sold' and new.status is distinct from 'sold' then
    raise exception 'A sold product cannot be reactivated.'
      using errcode = '23514';
  end if;

  if old.status is distinct from 'sold'
     and new.status = 'sold'
     and current_user <> 'postgres' then
    raise exception 'Products can only be marked sold by the checkout routine.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_product_sale_status() from public, anon, authenticated;

drop trigger if exists guard_product_sale_status on public.products;
create trigger guard_product_sale_status
before update of status on public.products
for each row
execute function public.guard_product_sale_status();

commit;
