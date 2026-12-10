begin;

-- New listings use the site's IRR base. Existing PI listings are deliberately preserved.
alter table public.products alter column currency_code set default 'IRR';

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
  v_product_currency varchar(8);
  v_wallet_currency varchar(8);
  v_order public.orders%rowtype;
  v_balance numeric(20,6);
begin
  if v_buyer is null then raise exception 'احراز هویت لازم است.' using errcode = '28000'; end if;
  if p_idempotency_key is null then raise exception 'کلید درخواست معتبر نیست.' using errcode = '22023'; end if;

  select * into v_order from public.orders
    where buyer_id = v_buyer and idempotency_key = p_idempotency_key;
  if found then return to_jsonb(v_order); end if;

  select seller_id, price, status, currency_code
    into v_seller, v_price, v_status, v_product_currency
    from public.products where id = p_product_id for update;
  if not found then raise exception 'این کالا دیگر در دسترس نیست.' using errcode = 'P0002'; end if;

  select * into v_order from public.orders
    where buyer_id = v_buyer and idempotency_key = p_idempotency_key;
  if found then return to_jsonb(v_order); end if;

  if v_status <> 'active' then raise exception 'این کالا دیگر در دسترس نیست.' using errcode = 'P0002'; end if;
  if v_seller = v_buyer then raise exception 'خرید کالای خودتان مجاز نیست.' using errcode = '22023'; end if;

  insert into public.wallet_accounts(user_id) values (v_buyer), (v_seller)
    on conflict (user_id) do nothing;
  perform 1 from public.wallet_accounts
    where user_id in (v_buyer, v_seller) order by user_id for update;

  select balance, currency_code into v_balance, v_wallet_currency
    from public.wallet_accounts where user_id = v_buyer;

  if v_product_currency <> v_wallet_currency then
    raise exception 'واحد پول آگهی با واحد کیف پول یکسان نیست؛ تبدیل خودکار انجام نمی‌شود.' using errcode = '22023';
  end if;
  if v_balance < v_price then raise exception 'موجودی کیف پول کافی نیست.' using errcode = 'P0001'; end if;

  update public.wallet_accounts set balance = balance - v_price, updated_at = now()
    where user_id = v_buyer;
  update public.wallet_accounts set balance = balance + v_price, updated_at = now()
    where user_id = v_seller and currency_code = v_wallet_currency;
  if not found then raise exception 'واحد پول کیف‌پول فروشنده با خریدار یکسان نیست.' using errcode = '22023'; end if;

  insert into public.orders(product_id,buyer_id,seller_id,amount,currency_code,status,idempotency_key)
    values (p_product_id,v_buyer,v_seller,v_price,v_wallet_currency,'paid',p_idempotency_key)
    returning * into v_order;
  insert into public.wallet_transactions(user_id,order_id,entry_type,amount,currency_code,description,idempotency_key)
    values
      (v_buyer,v_order.id,'debit',v_price,v_wallet_currency,'پرداخت خرید کالا',p_idempotency_key),
      (v_seller,v_order.id,'credit',v_price,v_wallet_currency,'دریافت وجه فروش کالا',p_idempotency_key);
  update public.products set status = 'sold', updated_at = now() where id = p_product_id;
  return to_jsonb(v_order);
end;
$$;

revoke all on function public.purchase_product(uuid, uuid) from public;
grant execute on function public.purchase_product(uuid, uuid) to authenticated;

commit;