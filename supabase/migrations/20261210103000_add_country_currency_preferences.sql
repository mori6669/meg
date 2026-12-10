alter table public.profiles
  add column if not exists country_code text not null default 'DE',
  add column if not exists display_currency character(3) not null default 'EUR';
alter table public.profiles
  add constraint profiles_country_code_format check (country_code ~ '^[A-Z]{2}$') not valid;
alter table public.profiles
  add constraint profiles_display_currency_format check (display_currency ~ '^[A-Z]{3}$') not valid;
alter table public.profiles validate constraint profiles_country_code_format;
alter table public.profiles validate constraint profiles_display_currency_format;