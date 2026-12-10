-- Set MEG's internal wallet ledger base currency to Iranian rial (IRR).
-- Existing non-zero balances in another currency block this migration to prevent
-- silently relabeling value. Zero balances can be safely initialized as IRR.

begin;

do $$
begin
  if exists (
    select 1
    from public.wallet_accounts
    where balance <> 0 and currency_code <> 'IRR'
  ) then
    raise exception 'Cannot change wallet base currency while non-zero balances exist in another currency.';
  end if;
end $$;

alter table public.wallet_accounts
  alter column currency_code set default 'IRR';

alter table public.wallet_transactions
  alter column currency_code set default 'IRR';

alter table public.orders
  alter column currency_code set default 'IRR';

update public.wallet_accounts
set currency_code = 'IRR', updated_at = now()
where currency_code <> 'IRR' and balance = 0;

commit;
