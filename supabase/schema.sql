-- MEG Market product listings schema
-- Run this file in Supabase SQL Editor before enabling product listings.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title varchar(120) not null check (char_length(title) >= 3),
  description text not null check (char_length(description) >= 10),
  price numeric(20, 6) not null check (price > 0),
  category varchar(80) not null,
  condition varchar(40) not null,
  location varchar(160),
  image_urls text[] not null default '{}',
  status varchar(16) not null default 'active' check (status in ('active', 'sold', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_created_idx on public.products(status, created_at desc);
create index if not exists products_seller_created_idx on public.products(seller_id, created_at desc);
create index if not exists products_category_idx on public.products(category);

alter table public.products enable row level security;

drop policy if exists "Anyone can view active products" on public.products;
create policy "Anyone can view active products"
  on public.products for select
  using (status = 'active' or auth.uid() = seller_id);

drop policy if exists "Authenticated users can create their own products" on public.products;
create policy "Authenticated users can create their own products"
  on public.products for insert
  to authenticated
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can update their own products" on public.products;
create policy "Sellers can update their own products"
  on public.products for update
  to authenticated
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can delete their own products" on public.products;
create policy "Sellers can delete their own products"
  on public.products for delete
  to authenticated
  using (auth.uid() = seller_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Users upload their own product images" on storage.objects;
create policy "Users upload their own product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users update their own product images" on storage.objects;
create policy "Users update their own product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete their own product images" on storage.objects;
create policy "Users delete their own product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
