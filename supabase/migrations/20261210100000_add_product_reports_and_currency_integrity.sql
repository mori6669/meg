begin;
alter table public.profiles
  add constraint profiles_country_display_currency_match
  check (
    display_currency = case country_code
      when 'DE' then 'EUR' when 'IR' then 'IRR' when 'US' then 'USD'
      when 'GB' then 'GBP' when 'CN' then 'CNY' when 'AE' then 'AED'
      when 'TR' then 'TRY' when 'IN' then 'INR' when 'PK' then 'PKR'
      when 'CA' then 'CAD' when 'AU' then 'AUD' when 'CH' then 'CHF'
      when 'JP' then 'JPY' when 'KR' then 'KRW' when 'BR' then 'BRL'
      when 'SA' then 'SAR' when 'QA' then 'QAR' when 'KW' then 'KWD'
      when 'IQ' then 'IQD' when 'FR' then 'EUR' when 'IT' then 'EUR'
      when 'ES' then 'EUR' when 'NL' then 'EUR' when 'AT' then 'EUR'
      when 'BE' then 'EUR' when 'PL' then 'PLN' when 'SE' then 'SEK'
      when 'NO' then 'NOK' when 'DK' then 'DKK' when 'NZ' then 'NZD'
      when 'ZA' then 'ZAR' when 'EG' then 'EGP' when 'NG' then 'NGN'
      when 'MY' then 'MYR' when 'SG' then 'SGD' else null end
  );
create table public.product_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete restrict,
  reported_user_id uuid references public.profiles(id) on delete restrict,
  reason text not null check (reason in ('fraud','prohibited_item','misleading','spam','harassment','other')),
  details text check (details is null or char_length(details) <= 2000),
  status text not null default 'open' check (status in ('open','under_review','resolved','rejected')),
  moderator_note text check (moderator_note is null or char_length(moderator_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_reports_single_target check (
    (product_id is not null)::integer + (reported_user_id is not null)::integer = 1
  )
);
create index product_reports_status_created_idx on public.product_reports(status, created_at desc);
create index product_reports_reporter_created_idx on public.product_reports(reporter_id, created_at desc);
create index if not exists orders_buyer_created_idx on public.orders(buyer_id, created_at desc);
create index if not exists orders_seller_created_idx on public.orders(seller_id, created_at desc);
alter table public.product_reports enable row level security;
revoke all on public.product_reports from anon, authenticated;
grant select, insert, update on public.product_reports to authenticated;
create policy product_reports_insert_own on public.product_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy product_reports_read_own_or_admin on public.product_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select coalesce(auth.jwt()->'app_metadata'->>'meg_role','')) = 'admin');
create policy product_reports_update_admin on public.product_reports for update to authenticated
  using ((select coalesce(auth.jwt()->'app_metadata'->>'meg_role','')) = 'admin')
  with check ((select coalesce(auth.jwt()->'app_metadata'->>'meg_role','')) = 'admin');
commit;
