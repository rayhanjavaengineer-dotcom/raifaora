-- RAIFAORA product identity hardening
-- Keep the existing products.id primary keys unchanged: historical order items
-- already reference them. Add a stable, neutral public SKU for new operations.
-- Product origin is separate metadata and remains NULL until supplier evidence
-- has been checked; never infer origin from the SKU or product name.

create sequence if not exists public.products_sku_seq start with 1;

alter table public.products
  add column if not exists sku text;

alter table public.products
  add column if not exists origin_country text;

with numbered_products as (
  select id, row_number() over (order by created_at asc, id asc) as sequence_number
  from public.products
  where sku is null
)
update public.products as product
set sku = 'RAI-P-' || lpad(numbered_products.sequence_number::text, 6, '0')
from numbered_products
where product.id = numbered_products.id;

select setval(
  'public.products_sku_seq',
  coalesce((select max(substring(sku from 7)::bigint) from public.products where sku ~ '^RAI-P-[0-9]{6}$'), 0) + 1,
  false
);

alter table public.products
  alter column sku set default ('RAI-P-' || lpad(nextval('public.products_sku_seq')::text, 6, '0'));

alter table public.products
  alter column sku set not null;

create unique index if not exists products_sku_unique_idx
  on public.products (sku);

create index if not exists products_active_category_created_idx
  on public.products (active, category, created_at);

comment on column public.products.id is
  'Immutable internal product key. Do not change or reuse; order history may reference it.';
comment on column public.products.sku is
  'Stable neutral public product identifier, generated as RAI-P-000001; never encode origin/category here.';
comment on column public.products.origin_country is
  'Verified country of manufacture/origin, stored separately from the immutable product identifier.';
