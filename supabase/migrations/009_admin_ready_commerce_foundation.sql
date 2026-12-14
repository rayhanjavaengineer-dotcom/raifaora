-- RAIFAORA admin-ready commerce foundation
-- Apply to STAGING first. This migration does not create an Admin UI or enable OAuth.
-- Admin access is granted only to a confirmed Supabase Auth user whose email is allowlisted.
-- Never place Supabase service-role keys or provider secrets in the browser.

begin;

-- ---------------------------------------------------------------------------
-- Admin identity and authorization
-- ---------------------------------------------------------------------------
create table if not exists public.admin_allowlist (
  email text primary key,
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_allowlist_email_normalized check (email = lower(btrim(email)) and position('@' in email) > 1)
);

insert into public.admin_allowlist (email, role, active)
values ('rayhan.java.engineer@gmail.com', 'super_admin', true)
on conflict (email) do update
set role = 'super_admin', active = true, updated_at = now();

create or replace function public.is_raifaora_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from auth.users as u
    join public.admin_allowlist as a
      on lower(a.email) = lower(u.email)
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and a.active = true
  );
$function$;

create or replace function public.is_raifaora_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from auth.users as u
    join public.admin_allowlist as a
      on lower(a.email) = lower(u.email)
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and a.active = true
      and a.role = 'super_admin'
  );
$function$;

revoke all on function public.is_raifaora_admin() from public, anon;
revoke all on function public.is_raifaora_super_admin() from public, anon;
grant execute on function public.is_raifaora_admin() to authenticated;
grant execute on function public.is_raifaora_super_admin() to authenticated;

alter table public.admin_allowlist enable row level security;
revoke all on public.admin_allowlist from anon, authenticated;
grant select, insert, update, delete on public.admin_allowlist to authenticated;
drop policy if exists "Super admins manage RAIFAORA admin allowlist" on public.admin_allowlist;
create policy "Super admins manage RAIFAORA admin allowlist"
on public.admin_allowlist for all to authenticated
using (public.is_raifaora_super_admin())
with check (public.is_raifaora_super_admin());

-- ---------------------------------------------------------------------------
-- Product lifecycle and catalogue management metadata
-- ---------------------------------------------------------------------------
alter table public.products
  add column if not exists is_demo boolean not null default false,
  add column if not exists archived_at timestamptz,
  add column if not exists featured boolean not null default false,
  add column if not exists sort_order integer not null default 0,
  add column if not exists low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  add column if not exists attributes jsonb not null default '{}'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

-- Existing seeded demo catalogue IDs are explicitly marked, not inferred from names.
update public.products
set is_demo = true
where id ~ '^RAI-BD-[0-9]{3}$'
  and is_demo = false;

create index if not exists products_storefront_sort_idx
  on public.products (active, archived_at, featured desc, sort_order, created_at);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on update cascade on delete restrict,
  image_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_images_http_url check (image_url ~ '^https?://')
);
create index if not exists product_images_product_sort_idx
  on public.product_images (product_id, active, sort_order);

alter table public.product_images enable row level security;
drop policy if exists "Public can view active product images" on public.product_images;
create policy "Public can view active product images"
on public.product_images for select to anon, authenticated
using (active = true);
drop policy if exists "Admins manage product images" on public.product_images;
create policy "Admins manage product images"
on public.product_images for all to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select on public.product_images to anon, authenticated;
grant insert, update on public.product_images to authenticated;
revoke delete on public.product_images from anon, authenticated;

-- Products are archived instead of physically deleted so historical order items
-- and reporting never lose their product identity.
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
on public.products for select to authenticated
using (public.is_raifaora_admin());
drop policy if exists "Admins insert products" on public.products;
create policy "Admins insert products"
on public.products for insert to authenticated
with check (public.is_raifaora_admin());
drop policy if exists "Admins update products" on public.products;
create policy "Admins update products"
on public.products for update to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select, insert, update on public.products to authenticated;
revoke delete on public.products from anon, authenticated;

create or replace function public.admin_archive_product(p_product_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not public.is_raifaora_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  update public.products
  set active = false, archived_at = coalesce(archived_at, now()), updated_at = now()
  where id = p_product_id;
  return found;
end;
$function$;

create or replace function public.admin_restore_product(p_product_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not public.is_raifaora_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  update public.products
  set active = true, archived_at = null, updated_at = now()
  where id = p_product_id;
  return found;
end;
$function$;
revoke all on function public.admin_archive_product(text) from public, anon;
revoke all on function public.admin_restore_product(text) from public, anon;
grant execute on function public.admin_archive_product(text) to authenticated;
grant execute on function public.admin_restore_product(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Categories, homepage slides, editable pages, and public store settings
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  display_name text not null default '',
  name_bn text not null default '',
  description text not null default '',
  description_bn text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint categories_image_url check (image_url = '' or image_url ~ '^https?://')
);

insert into public.categories (slug, name, display_name, name_bn, description, description_bn, image_url, image_alt, sort_order, active)
values
('kitchen', 'Kitchen', 'Kitchen', 'কিচেন', 'Cookware, tableware, storage and everyday kitchen essentials.', 'কুকওয়্যার, টেবিলওয়্যার, স্টোরেজ ও দৈনন্দিন কিচেন সামগ্রী।', 'https://www.rflbd.com/Application/storage/app/public/relativeContentPath/products/8de7b681c104c657ba7232dcb49f51142.jpg', 'Kitchen cookware and household essentials', 1, true),
('bedroom', 'Bedroom', 'Bedroom & Living', 'বেডরুম ও লিভিং', 'Bedding, comforters, curtains, cushions, rugs and home decor.', 'বেডিং, কমফোর্টার, পর্দা, কুশন, কার্পেট ও হোম ডেকর।', 'https://img.drz.lazcdn.com/static/bd/p/c91b859c566448820713c7b8f2ce3f5b.jpg_720x720q80.jpg', 'Bedroom bedding and home textile collection', 2, true),
('men', 'Men', 'Men’s Fashion', 'পুরুষদের ফ্যাশন', 'Panjabis, shirts, casualwear and occasionwear.', 'পাঞ্জাবি, শার্ট, ক্যাজুয়াল ও বিশেষ দিনের পোশাক।', 'https://twelvebd.com/cdn/shop/files/MY-PANE-TM24-04F-47220_1.jpg?v=1756710553&width=1445', 'Menswear collection', 3, true),
('women', 'Women', 'Women’s Fashion', 'নারীদের ফ্যাশন', 'Abayas, hijabs, niqabs, accessories and selected cosmetics.', 'আবায়া, হিজাব, নিকাব, অ্যাকসেসরিজ ও নির্বাচিত কসমেটিক্স।', 'https://wlfirxaowdvmwqybesjq.supabase.co/storage/v1/object/public/media/products/2026/sample-classic-nida-abaya-1.webp', 'Modest womenswear collection', 4, true),
('kids-baby', 'Kids & Baby', 'Kids & Baby', 'শিশু ও বেবি', 'Kidswear, newborn essentials, toys and baby care.', 'শিশুদের পোশাক, নবজাতকের সামগ্রী, খেলনা ও বেবি কেয়ার।', 'https://image.monowamart.com/images/w_400___38883aa-mami-baby-cotton-half-sleeve-romper-2pcs-thailand-0-3-months-3-6-months-6-12-months-6.webp?target=https%3A%2F%2Ferp.monowamart.com%2Fstorage%2Ffiles%2F1%2F38883aa-mami-baby-cotton-half-sleeve-romper-2pcs-thailand-0-3-months-3-6-months-6-12-months-6.jpg', 'Kids and baby clothing collection', 5, true)
on conflict (slug) do update set
  name = excluded.name,
  display_name = excluded.display_name,
  name_bn = excluded.name_bn,
  description = excluded.description,
  description_bn = excluded.description_bn,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  sort_order = excluded.sort_order;

alter table public.categories enable row level security;
drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
on public.categories for select to anon, authenticated
using (active = true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
on public.categories for all to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select on public.categories to anon, authenticated;
grant insert, update on public.categories to authenticated;
revoke delete on public.categories from anon, authenticated;

create table if not exists public.homepage_slides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_slug text references public.categories(slug) on update cascade on delete set null,
  title text not null,
  title_bn text not null default '',
  description text not null default '',
  description_bn text not null default '',
  image_url text not null,
  image_alt text not null default '',
  image_position text not null default 'center',
  sort_order integer not null default 0,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint homepage_slides_http_url check (image_url ~ '^https?://'),
  constraint homepage_slides_schedule check (ends_at is null or starts_at is null or ends_at > starts_at)
);

insert into public.homepage_slides (slug, category_slug, title, title_bn, description, description_bn, image_url, image_alt, image_position, sort_order, active)
values
('kitchen-everyday-ease', 'kitchen', 'A little more ease in every meal.', 'রান্নাঘরে প্রতিদিনের সহজতা।', 'Cookware, tableware, storage, utensils and clever kitchen essentials for everyday cooking.', 'কুকওয়্যার, টেবিলওয়্যার, স্টোরেজ, রান্নার সরঞ্জাম ও প্রয়োজনীয় কিচেন সামগ্রী।', 'https://www.rflbd.com/Application/storage/app/public/relativeContentPath/products/8de7b681c104c657ba7232dcb49f51142.jpg', 'Kitchen cookware and household essentials', 'center', 1, true),
('bedroom-better-living', 'bedroom', 'Make room for better living.', 'আরাম ও সৌন্দর্যে সাজুক ঘর।', 'Comforters, quilts, pillows, curtains, cushions, rugs and thoughtful home accents.', 'কমফোর্টার, কুইল্ট, বালিশ, পর্দা, কুশন, কার্পেট ও ঘর সাজানোর সামগ্রী।', 'https://img.drz.lazcdn.com/static/bd/p/c91b859c566448820713c7b8f2ce3f5b.jpg_720x720q80.jpg', 'Bedroom bedding and home textile collection', 'center', 2, true),
('mens-modern-tradition', 'men', 'Tradition, with a modern point of view.', 'ঐতিহ্যে আধুনিকতার ছোঁয়া।', 'Panjabis, shirts, everyday essentials and occasion wear selected for men.', 'পাঞ্জাবি, শার্ট, দৈনন্দিন পোশাক ও বিশেষ দিনের ফ্যাশন।', 'https://twelvebd.com/cdn/shop/files/MY-PANE-TM24-04F-47220_1.jpg?v=1756710553&width=1445', 'Menswear collection', 'center 30%', 3, true),
('womens-modest-style', 'women', 'Modest style. Beautiful details.', 'শালীন সাজে সৌন্দর্যের ছোঁয়া।', 'Abayas, burqas, hijabs, khimars, niqabs, bangles, jewellery and selected cosmetics.', 'আবায়া, বোরখা, হিজাব, খিমার, নিকাব, চুড়ি, গয়না ও নির্বাচিত কসমেটিক্স।', 'https://wlfirxaowdvmwqybesjq.supabase.co/storage/v1/object/public/media/products/2026/sample-classic-nida-abaya-1.webp', 'Modest womenswear collection', 'center 24%', 4, true),
('kids-little-essentials', 'kids-baby', 'Little essentials. A lot of love.', 'ছোট্টদের জন্য যত্নের আয়োজন।', 'Kidswear, newborn essentials, toys, nursery, feeding and baby-care favourites.', 'শিশুদের পোশাক, নবজাতকের সামগ্রী, খেলনা, নার্সারি, ফিডিং ও বেবি কেয়ার।', 'https://image.monowamart.com/images/w_400___38883aa-mami-baby-cotton-half-sleeve-romper-2pcs-thailand-0-3-months-3-6-months-6-12-months-6.webp?target=https%3A%2F%2Ferp.monowamart.com%2Fstorage%2Ffiles%2F1%2F38883aa-mami-baby-cotton-half-sleeve-romper-2pcs-thailand-0-3-months-3-6-months-6-12-months-6.jpg', 'Kids and baby clothing collection', 'center', 5, true)
on conflict (slug) do update set
  category_slug = excluded.category_slug,
  title = excluded.title,
  title_bn = excluded.title_bn,
  description = excluded.description,
  description_bn = excluded.description_bn,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  image_position = excluded.image_position,
  sort_order = excluded.sort_order;

alter table public.homepage_slides enable row level security;
drop policy if exists "Public can view active homepage slides" on public.homepage_slides;
create policy "Public can view active homepage slides"
on public.homepage_slides for select to anon, authenticated
using (
  active = true
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at > now())
);
drop policy if exists "Admins manage homepage slides" on public.homepage_slides;
create policy "Admins manage homepage slides"
on public.homepage_slides for all to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select on public.homepage_slides to anon, authenticated;
grant insert, update on public.homepage_slides to authenticated;
revoke delete on public.homepage_slides from anon, authenticated;

create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_bn text not null default '',
  content text not null default '',
  content_bn text not null default '',
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.site_pages enable row level security;
drop policy if exists "Public can view published site pages" on public.site_pages;
create policy "Public can view published site pages"
on public.site_pages for select to anon, authenticated
using (published = true);
drop policy if exists "Admins manage site pages" on public.site_pages;
create policy "Admins manage site pages"
on public.site_pages for all to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select on public.site_pages to anon, authenticated;
grant insert, update on public.site_pages to authenticated;
revoke delete on public.site_pages from anon, authenticated;

create table if not exists public.store_settings (
  singleton boolean primary key default true check (singleton = true),
  store_name text not null default 'RAIFAORA',
  tagline text not null default 'SMART SHOPPING. BETTER LIVING.',
  tagline_bn text not null default 'যত্নে বেছে নেওয়া, আপনার আনন্দের জন্য।',
  support_phone text not null default '',
  whatsapp_number text not null default '',
  contact_email text not null default '',
  currency_code text not null default 'BDT' check (currency_code = 'BDT'),
  delivery_settings jsonb not null default '{"default_charge":80,"free_delivery_minimum":null}'::jsonb,
  public_payment_settings jsonb not null default '{"cod":true,"bkash":false,"nagad":false,"rocket":false,"upay":false,"card":false}'::jsonb,
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.store_settings (singleton)
values (true)
on conflict (singleton) do nothing;
alter table public.store_settings enable row level security;
drop policy if exists "Public can view store settings" on public.store_settings;
create policy "Public can view store settings"
on public.store_settings for select to anon, authenticated
using (true);
drop policy if exists "Admins manage store settings" on public.store_settings;
create policy "Admins manage store settings"
on public.store_settings for all to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;
revoke insert, delete on public.store_settings from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Promotions and operational order fields
-- ---------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  minimum_order integer not null default 0 check (minimum_order >= 0),
  maximum_discount integer check (maximum_discount is null or maximum_discount > 0),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  usage_count integer not null default 0 check (usage_count >= 0),
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coupons_code_normalized check (code = upper(btrim(code))),
  constraint coupons_schedule check (ends_at is null or starts_at is null or ends_at > starts_at)
);
alter table public.coupons enable row level security;
drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons"
on public.coupons for all to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select, insert, update on public.coupons to authenticated;
revoke all on public.coupons from anon;
revoke delete on public.coupons from anon, authenticated;

alter table public.orders
  add column if not exists is_demo boolean not null default false,
  add column if not exists payment_status text not null default 'pending',
  add column if not exists tracking_number text,
  add column if not exists shipping_provider text,
  add column if not exists admin_note text,
  add column if not exists cancelled_at timestamptz,
  add column if not exists updated_at timestamptz not null default now();

-- Replace legacy single-state checks with the lifecycle required by order operations.
do $block$
declare
  item record;
begin
  for item in
    select conname
    from pg_constraint
    where conrelid = 'public.orders'::regclass
      and contype = 'c'
      and (
        pg_get_constraintdef(oid) ilike '%status%'
        or pg_get_constraintdef(oid) ilike '%payment_method%'
      )
  loop
    execute format('alter table public.orders drop constraint %I', item.conname);
  end loop;
end;
$block$;

alter table public.orders
  add constraint orders_status_lifecycle_check
  check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded')),
  add constraint orders_payment_method_supported_check
  check (payment_method in ('cod', 'bkash', 'nagad', 'rocket', 'upay', 'card')),
  add constraint orders_payment_status_check
  check (payment_status in ('pending', 'paid', 'failed', 'partially_refunded', 'refunded'));

create index if not exists orders_admin_queue_idx
  on public.orders (status, created_at desc);
create index if not exists orders_demo_created_idx
  on public.orders (is_demo, created_at desc);

-- Customer/order PII remains hidden from the public. Admin access is role-gated.
drop policy if exists "Admins view orders" on public.orders;
create policy "Admins view orders"
on public.orders for select to authenticated
using (public.is_raifaora_admin());
drop policy if exists "Admins update order operations" on public.orders;
create policy "Admins update order operations"
on public.orders for update to authenticated
using (public.is_raifaora_admin())
with check (public.is_raifaora_admin());
grant select on public.orders to authenticated;
revoke update on public.orders from anon, authenticated;
grant update (status, payment_status, tracking_number, shipping_provider, admin_note, cancelled_at, updated_at)
on public.orders to authenticated;

-- Keep updated_at reliable regardless of which admin screen writes the row.
create or replace function public.touch_raifaora_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at := now();
  return new;
end;
$function$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at before update on public.products
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists product_images_touch_updated_at on public.product_images;
create trigger product_images_touch_updated_at before update on public.product_images
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists categories_touch_updated_at on public.categories;
create trigger categories_touch_updated_at before update on public.categories
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists homepage_slides_touch_updated_at on public.homepage_slides;
create trigger homepage_slides_touch_updated_at before update on public.homepage_slides
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists site_pages_touch_updated_at on public.site_pages;
create trigger site_pages_touch_updated_at before update on public.site_pages
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists store_settings_touch_updated_at on public.store_settings;
create trigger store_settings_touch_updated_at before update on public.store_settings
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists coupons_touch_updated_at on public.coupons;
create trigger coupons_touch_updated_at before update on public.coupons
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at before update on public.orders
for each row execute function public.touch_raifaora_updated_at();
drop trigger if exists admin_allowlist_touch_updated_at on public.admin_allowlist;
create trigger admin_allowlist_touch_updated_at before update on public.admin_allowlist
for each row execute function public.touch_raifaora_updated_at();

-- ---------------------------------------------------------------------------
-- Admin activity log: record what changed without copying customer PII.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_activity_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_activity_log_created_idx
  on public.admin_activity_log (created_at desc);
create index if not exists admin_activity_log_entity_idx
  on public.admin_activity_log (entity, entity_id, created_at desc);
alter table public.admin_activity_log enable row level security;
drop policy if exists "Admins view activity log" on public.admin_activity_log;
create policy "Admins view activity log"
on public.admin_activity_log for select to authenticated
using (public.is_raifaora_admin());
grant select on public.admin_activity_log to authenticated;
revoke insert, update, delete, truncate, references, trigger on public.admin_activity_log from anon, authenticated;

create or replace function public.log_raifaora_admin_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  row_data jsonb;
  entity_key text;
  event_action text;
  event_metadata jsonb := '{}'::jsonb;
  actor_email_value text;
begin
  -- Ignore anonymous/automated inventory changes (for example checkout stock
  -- reservation). This log is specifically for authenticated admin actions.
  if not public.is_raifaora_admin() then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    row_data := to_jsonb(old);
  else
    row_data := to_jsonb(new);
  end if;

  entity_key := coalesce(row_data ->> 'id', row_data ->> 'slug', row_data ->> 'order_code', row_data ->> 'singleton');
  event_action := lower(tg_op) || ':' || tg_table_name;

  if tg_table_name = 'orders' and tg_op = 'UPDATE' then
    event_metadata := jsonb_build_object(
      'old_status', old.status,
      'new_status', new.status,
      'old_payment_status', old.payment_status,
      'new_payment_status', new.payment_status
    );
  end if;

  select u.email into actor_email_value
  from auth.users as u
  where u.id = auth.uid();

  insert into public.admin_activity_log (
    actor_user_id, actor_email, action, entity, entity_id, metadata
  ) values (
    auth.uid(), actor_email_value, event_action, tg_table_name, entity_key, event_metadata
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$function$;

drop trigger if exists products_admin_activity_log on public.products;
create trigger products_admin_activity_log after insert or update or delete on public.products
for each row execute function public.log_raifaora_admin_activity();
drop trigger if exists orders_admin_activity_log on public.orders;
create trigger orders_admin_activity_log after update on public.orders
for each row execute function public.log_raifaora_admin_activity();
drop trigger if exists categories_admin_activity_log on public.categories;
create trigger categories_admin_activity_log after insert or update or delete on public.categories
for each row execute function public.log_raifaora_admin_activity();
drop trigger if exists homepage_slides_admin_activity_log on public.homepage_slides;
create trigger homepage_slides_admin_activity_log after insert or update or delete on public.homepage_slides
for each row execute function public.log_raifaora_admin_activity();
drop trigger if exists coupons_admin_activity_log on public.coupons;
create trigger coupons_admin_activity_log after insert or update or delete on public.coupons
for each row execute function public.log_raifaora_admin_activity();
drop trigger if exists store_settings_admin_activity_log on public.store_settings;
create trigger store_settings_admin_activity_log after update on public.store_settings
for each row execute function public.log_raifaora_admin_activity();

commit;
