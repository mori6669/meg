-- MEG Market Phase 5: internal wallet ledger and atomic checkout.
-- This does NOT connect to Pi Network or an external payment provider.
-- New marketplace listings use IRR; existing listings keep their recorded currency.
alter table public.products alter column currency_code set default 'IRR';
create table if not exists public.wallet_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance numeric(20,6) not null default 0 check (balance >= 0),
  currency_code varchar(8) not null default 'IRR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  buyer_id uuid not null references auth.users(id) on delete restrict,
  seller_id uuid not null references auth.users(id) on delete restrict,
  amount numeric(20,6) not null check (amount > 0),
  currency_code varchar(8) not null default 'IRR',
  status varchar(20) not null default 'paid' check (status in ('paid','cancelled','refunded')),
  idempotency_key uuid not null,
  created_at timestamptz not null default now(),
  unique (buyer_id, idempotency_key)
);
create index if not exists orders_buyer_created_idx on public.orders(buyer_id, created_at desc);
create index if not exists orders_seller_created_idx on public.orders(seller_id, created_at desc);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  order_id uuid references public.orders(id) on delete restrict,
  entry_type varchar(12) not null check (entry_type in ('credit','debit')),
  amount numeric(20,6) not null check (amount > 0),
  currency_code varchar(8) not null default 'IRR',
  description text not null,
  idempotency_key uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key, entry_type)
);
create index if not exists wallet_transactions_user_created_idx on public.wallet_transactions(user_id, created_at desc);

alter table public.wallet_accounts enable row level security;
alter table public.orders enable row level security;
alter table public.wallet_transactions enable row level security;

drop policy if exists "Users read their wallet" on public.wallet_accounts;
create policy "Users read their wallet" on public.wallet_accounts for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Participants read orders" on public.orders;
create policy "Participants read orders" on public.orders for select to authenticated using (auth.uid() = buyer_id or auth.uid() = seller_id);
drop policy if exists "Users read their wallet ledger" on public.wallet_transactions;
create policy "Users read their wallet ledger" on public.wallet_transactions for select to authenticated using (auth.uid() = user_id);

create or replace function public.create_wallet_for_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.wallet_accounts(user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_wallet on auth.users;
create trigger on_auth_user_created_wallet after insert on auth.users
for each row execute procedure public.create_wallet_for_new_user();

-- Existing accounts also receive an empty wallet.
insert into public.wallet_accounts(user_id)
select id from auth.users on conflict (user_id) do nothing;

create or replace function public.purchase_product(p_product_id uuid, p_idempotency_key uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_buyer uuid := auth.uid();
  v_seller uuid;
  v_price numeric(20,6);
  v_status text;
  v_currency varchar(8);
  v_product_currency varchar(8);
  v_order public.orders%rowtype;
  v_balance numeric(20,6);
begin
  if v_buyer is null then raise exception 'احراز هویت لازم است.' using errcode = '28000'; end if;
  if p_idempotency_key is null then raise exception 'کلید درخواست معتبر نیست.' using errcode = '22023'; end if;

  select * into v_order from public.orders
    where buyer_id = v_buyer and idempotency_key = p_idempotency_key;
  if found then return to_jsonb(v_order); end if;

  select seller_id, price, status, currency_code into v_seller, v_price, v_status, v_product_currency
    from public.products where id = p_product_id for update;
  if not found then raise exception 'این کالا دیگر در دسترس نیست.' using errcode = 'P0002'; end if;
  -- Recheck after acquiring the product row lock to make concurrent retries idempotent.
  select * into v_order from public.orders
    where buyer_id = v_buyer and idempotency_key = p_idempotency_key;
  if found then return to_jsonb(v_order); end if;
  if v_status <> 'active' then raise exception 'این کالا دیگر در دسترس نیست.' using errcode = 'P0002'; end if;
  if v_seller = v_buyer then raise exception 'خرید کالای خودتان مجاز نیست.' using errcode = '22023'; end if;

  insert into public.wallet_accounts(user_id) values (v_buyer), (v_seller)
    on conflict (user_id) do nothing;
  perform 1 from public.wallet_accounts
    where user_id in (v_buyer, v_seller) order by user_id for update;

  select balance, currency_code into v_balance, v_currency
    from public.wallet_accounts where user_id = v_buyer;
  if v_product_currency <> v_currency then raise exception 'واحد پول آگهی با واحد کیف پول یکسان نیست؛ تبدیل خودکار انجام نمی‌شود.' using errcode = '22023'; end if;
  if v_balance < v_price then raise exception 'موجودی کیف پول کافی نیست.' using errcode = 'P0001'; end if;

  update public.wallet_accounts set balance = balance - v_price, updated_at = now() where user_id = v_buyer;
  update public.wallet_accounts set balance = balance + v_price, updated_at = now()
    where user_id = v_seller and currency_code = v_currency;
  if not found then raise exception 'واحد پول کیف‌پول فروشنده با خریدار یکسان نیست.' using errcode = '22023'; end if;

  insert into public.orders(product_id,buyer_id,seller_id,amount,currency_code,status,idempotency_key)
    values (p_product_id,v_buyer,v_seller,v_price,v_currency,'paid',p_idempotency_key)
    returning * into v_order;
  insert into public.wallet_transactions(user_id,order_id,entry_type,amount,currency_code,description,idempotency_key)
    values
      (v_buyer,v_order.id,'debit',v_price,v_currency,'پرداخت خرید کالا',p_idempotency_key),
      (v_seller,v_order.id,'credit',v_price,v_currency,'دریافت وجه فروش کالا',p_idempotency_key);
  update public.products set status = 'sold', updated_at = now() where id = p_product_id;
  return to_jsonb(v_order);
end;
$$;

revoke all on function public.purchase_product(uuid, uuid) from public;
grant execute on function public.purchase_product(uuid, uuid) to authenticated;
