-- MEG Market phase 8: schema compatibility, least-privilege grants and storage.
-- Applied to project matqjkzxnnzajmlwlvhz. Safe to re-run on the same schema.
-- Wallet balances are an internal demo ledger only, not real Pi or fiat payments.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

alter table public.products
  add column if not exists category text,
  add column if not exists location text,
  add column if not exists image_urls text[] not null default '{}';
alter table public.products alter column currency_code set default 'PI';
alter table public.products drop constraint if exists products_condition_check;
alter table public.products add constraint products_condition_check
  check (condition in ('new','like_new','used','for_parts','like-new','good','fair','needs-repair'));
alter table public.products drop constraint if exists products_status_check;
alter table public.products add constraint products_status_check
  check (status in ('draft','active','reserved','sold','rejected','archived','hidden'));
create index if not exists products_category_text_active_idx
  on public.products(category,published_at desc) where status='active';

alter table public.orders
  add column if not exists product_id uuid references public.products(id) on delete restrict,
  add column if not exists seller_id uuid references public.profiles(id) on delete restrict,
  add column if not exists amount numeric(20,6) check (amount is null or amount > 0),
  add column if not exists idempotency_key uuid;
create unique index if not exists orders_buyer_idempotency_unique
  on public.orders(buyer_id,idempotency_key) where idempotency_key is not null;
create index if not exists orders_seller_created_app_idx on public.orders(seller_id,created_at desc);
create index if not exists orders_product_id_app_idx on public.orders(product_id);

create table if not exists public.wallet_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  balance numeric(20,6) not null default 0 check(balance>=0),
  currency_code varchar(8) not null default 'PI',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  order_id uuid references public.orders(id) on delete restrict,
  entry_type varchar(12) not null check(entry_type in ('credit','debit')),
  amount numeric(20,6) not null check(amount>0),
  currency_code varchar(8) not null default 'PI',
  description text not null,
  idempotency_key uuid not null,
  created_at timestamptz not null default now(),
  unique(user_id,idempotency_key,entry_type)
);
create index if not exists wallet_transactions_order_id_idx on public.wallet_transactions(order_id);
alter table public.wallet_accounts enable row level security;
alter table public.wallet_transactions enable row level security;
drop policy if exists wallet_accounts_read_own on public.wallet_accounts;
create policy wallet_accounts_read_own on public.wallet_accounts
  for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists wallet_transactions_read_own on public.wallet_transactions;
create policy wallet_transactions_read_own on public.wallet_transactions
  for select to authenticated using(user_id=(select auth.uid()));

create or replace function private.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  insert into public.profiles(id,display_name)
  values(new.id,nullif(new.raw_user_meta_data->>'full_name',''))
  on conflict(id) do nothing;
  insert into public.wallet_accounts(user_id) values(new.id)
  on conflict(user_id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_auth_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created_meg on auth.users;
create trigger on_auth_user_created_meg after insert on auth.users
for each row execute function private.handle_new_auth_user();
insert into public.wallet_accounts(user_id)
select id from auth.users on conflict(user_id) do nothing;

create or replace function private.touch_conversation_updated_at()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  update public.conversations set updated_at=now() where id=new.conversation_id;
  return new;
end;
$$;
revoke all on function private.touch_conversation_updated_at() from public,anon,authenticated;
drop trigger if exists messages_touch_conversation on public.messages;
create trigger messages_touch_conversation after insert on public.messages
for each row execute function private.touch_conversation_updated_at();
drop function if exists public.touch_conversation_updated_at();

-- Deliberately SECURITY DEFINER: clients have no direct ledger write grants.
-- It verifies auth.uid(), locks product and wallets, checks currency and idempotency.
create or replace function public.purchase_product(p_product_id uuid,p_idempotency_key uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
  v_buyer uuid:=auth.uid();
  v_seller uuid;
  v_price numeric(20,6);
  v_status text;
  v_product_currency varchar(8);
  v_wallet_currency varchar(8);
  v_order public.orders%rowtype;
  v_balance numeric(20,6);
begin
  if v_buyer is null then raise exception 'احراز هویت لازم است.' using errcode='28000'; end if;
  if p_product_id is null or p_idempotency_key is null then raise exception 'درخواست معتبر نیست.' using errcode='22023'; end if;
  select * into v_order from public.orders where buyer_id=v_buyer and idempotency_key=p_idempotency_key;
  if found then return to_jsonb(v_order); end if;
  select seller_id,price,status,currency_code into v_seller,v_price,v_status,v_product_currency
  from public.products where id=p_product_id for update;
  if not found or v_status<>'active' then raise exception 'این کالا دیگر در دسترس نیست.' using errcode='P0002'; end if;
  if v_seller=v_buyer then raise exception 'خرید کالای خودتان مجاز نیست.' using errcode='22023'; end if;
  insert into public.wallet_accounts(user_id) values(v_buyer),(v_seller) on conflict(user_id) do nothing;
  perform 1 from public.wallet_accounts where user_id in(v_buyer,v_seller) order by user_id for update;
  select balance,currency_code into v_balance,v_wallet_currency from public.wallet_accounts where user_id=v_buyer;
  if v_product_currency<>v_wallet_currency then raise exception 'واحد پول کالا و کیف پول خریدار یکسان نیست.' using errcode='22023'; end if;
  if exists(select 1 from public.wallet_accounts where user_id=v_seller and currency_code<>v_wallet_currency) then
    raise exception 'واحد پول کیف پول‌ها یکسان نیست.' using errcode='22023';
  end if;
  if v_balance<v_price then raise exception 'موجودی کیف پول کافی نیست.' using errcode='P0001'; end if;
  update public.wallet_accounts set balance=balance-v_price,updated_at=now() where user_id=v_buyer;
  update public.wallet_accounts set balance=balance+v_price,updated_at=now() where user_id=v_seller;
  insert into public.orders(buyer_id,seller_id,product_id,amount,currency_code,status,idempotency_key,subtotal,total_amount)
  values(v_buyer,v_seller,p_product_id,v_price,v_wallet_currency,'paid',p_idempotency_key,v_price,v_price)
  returning * into v_order;
  insert into public.wallet_transactions(user_id,order_id,entry_type,amount,currency_code,description,idempotency_key)
  values(v_buyer,v_order.id,'debit',v_price,v_wallet_currency,'ثبت خرید آزمایشی کالا',p_idempotency_key),
        (v_seller,v_order.id,'credit',v_price,v_wallet_currency,'ثبت فروش آزمایشی کالا',p_idempotency_key);
  update public.products set status='sold',updated_at=now() where id=p_product_id;
  return to_jsonb(v_order);
end;
$$;
revoke all on function public.purchase_product(uuid,uuid) from public,anon;
grant execute on function public.purchase_product(uuid,uuid) to authenticated;

-- Remove all inherited client grants, including dangerous TRUNCATE/REFERENCES/TRIGGER.
revoke all privileges on all tables in schema public from anon,authenticated;
revoke all privileges on all sequences in schema public from anon,authenticated;
grant usage on schema public to anon,authenticated;
grant select on public.categories,public.products,public.product_images,public.reviews to anon,authenticated;
grant insert,update,delete on public.products,public.product_images to authenticated;
grant insert on public.reviews to authenticated;
grant select,insert,update on public.profiles to authenticated;
grant select,insert,update,delete on public.favorites,public.carts,public.cart_items to authenticated;
grant select on public.orders,public.order_items,public.payments to authenticated;
grant select,insert on public.conversations,public.messages to authenticated;
grant select,update on public.notifications to authenticated;
grant select on public.wallet_accounts,public.wallet_transactions to authenticated;
drop policy if exists orders_read_buyer on public.orders;
drop policy if exists orders_read_participant on public.orders;
create policy orders_read_participant on public.orders for select to authenticated
using(buyer_id=(select auth.uid()) or seller_id=(select auth.uid()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists meg_product_images_public_read on storage.objects;
create policy meg_product_images_public_read on storage.objects for select to anon,authenticated using(bucket_id='product-images');
drop policy if exists meg_product_images_insert_own_folder on storage.objects;
create policy meg_product_images_insert_own_folder on storage.objects for insert to authenticated
with check(bucket_id='product-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists meg_product_images_update_own_folder on storage.objects;
create policy meg_product_images_update_own_folder on storage.objects for update to authenticated
using(bucket_id='product-images' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check(bucket_id='product-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists meg_product_images_delete_own_folder on storage.objects;
create policy meg_product_images_delete_own_folder on storage.objects for delete to authenticated
using(bucket_id='product-images' and (storage.foldername(name))[1]=(select auth.uid())::text);

create index if not exists cart_items_product_id_idx on public.cart_items(product_id);
create index if not exists categories_parent_id_idx on public.categories(parent_id);
create index if not exists favorites_product_id_idx on public.favorites(product_id);
create index if not exists messages_sender_id_idx on public.messages(sender_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_product_id_idx on public.order_items(product_id);
create index if not exists reviews_reviewer_id_idx on public.reviews(reviewer_id);
create index if not exists reviews_seller_id_idx on public.reviews(seller_id);
