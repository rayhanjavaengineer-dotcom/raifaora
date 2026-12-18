-- RAIFAORA category subcategory foundation
-- Apply to the STAGING Supabase project only.
-- Existing category rows and product category text are preserved.
begin;

create table if not exists public.category_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on update cascade on delete restrict,
  slug text not null,
  name text not null,
  name_bn text not null default '',
  description text not null default '',
  description_bn text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint category_subcategories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint category_subcategories_category_slug_unique unique (category_id, slug),
  constraint category_subcategories_name_unique unique (category_id, name)
);

create index if not exists category_subcategories_category_sort_idx
  on public.category_subcategories (category_id, active, sort_order, name);

alter table public.products
  add column if not exists subcategory_id uuid;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_subcategory_id_fkey'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_subcategory_id_fkey
      foreign key (subcategory_id)
      references public.category_subcategories(id)
      on update cascade on delete set null;
  end if;
end $$;

create index if not exists products_subcategory_id_idx
  on public.products (subcategory_id)
  where subcategory_id is not null;

alter table public.category_subcategories enable row level security;

drop policy if exists "Public can view active category subcategories" on public.category_subcategories;
create policy "Public can view active category subcategories"
  on public.category_subcategories for select to anon, authenticated
  using (
    active = true
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.active = true
    )
  );

drop policy if exists "Admins manage category subcategories" on public.category_subcategories;
create policy "Admins manage category subcategories"
  on public.category_subcategories for all to authenticated
  using (public.is_raifaora_admin())
  with check (public.is_raifaora_admin());

grant select on public.category_subcategories to anon, authenticated;
grant insert, update on public.category_subcategories to authenticated;
revoke delete on public.category_subcategories from anon, authenticated;

-- Seed only missing rows. Re-running this migration will not overwrite admin edits.
with seed(category_slug, slug, name, name_bn, description, description_bn, sort_order) as (
  values
    ('kitchen','cookware','Cookware','রান্নার হাঁড়ি-পাতিল','Pots, pans and everyday cooking essentials.','হাঁড়ি, পাতিল, কড়াই ও রান্নার প্রয়োজনীয় সামগ্রী।',1),
    ('kitchen','tableware','Tableware','টেবিলওয়্যার','Dinnerware, plates, bowls and serving essentials.','ডিনার সেট, প্লেট, বাটি ও পরিবেশনের সামগ্রী।',2),
    ('kitchen','storage','Storage','স্টোরেজ','Kitchen jars, containers and organizers.','কিচেন জার, কনটেইনার ও অর্গানাইজার।',3),
    ('kitchen','kitchen-tools','Kitchen Tools','রান্নার সরঞ্জাম','Useful tools and utensils for daily cooking.','দৈনন্দিন রান্নার প্রয়োজনীয় সরঞ্জাম।',4),
    ('bedroom','bedsheets','Bedsheets','বেডশিট','Bedsheets and coordinated bedding.','বেডশিট ও বিছানার সমন্বিত সামগ্রী।',1),
    ('bedroom','comforters','Comforters','কমফোর্টার','Comforters, quilts and warm bedding.','কমফোর্টার, কুইল্ট ও আরামদায়ক বিছানার সামগ্রী।',2),
    ('bedroom','pillows','Pillows','বালিশ','Pillows and cushion essentials.','বালিশ ও কুশন।',3),
    ('bedroom','curtains','Curtains','পর্দা','Curtains and window dressing.','পর্দা ও জানালার সাজসজ্জা।',4),
    ('bedroom','rugs-decor','Rugs & Decor','কার্পেট ও ঘর সাজানো','Rugs and thoughtful home accents.','কার্পেট ও ঘর সাজানোর সামগ্রী।',5),
    ('men','panjabi','Panjabi','পাঞ্জাবি','Traditional and contemporary panjabis.','ঐতিহ্যবাহী ও আধুনিক পাঞ্জাবি।',1),
    ('men','shirts','Shirts','শার্ট','Everyday and occasion shirts.','দৈনন্দিন ও বিশেষ উপলক্ষের শার্ট।',2),
    ('men','pajamas','Pajamas','পায়জামা','Comfortable everyday pajama styles.','আরামদায়ক দৈনন্দিন পায়জামা।',3),
    ('men','casualwear','Casualwear','ক্যাজুয়াল পোশাক','Relaxed everyday menswear.','দৈনন্দিন ব্যবহারের ক্যাজুয়াল পোশাক।',4),
    ('women','abaya','Abaya','আবায়া','Modest abaya styles and designs.','বিভিন্ন ডিজাইনের শালীন আবায়া।',1),
    ('women','hijab','Hijab','হিজাব','Hijabs in selected fabrics and colours.','বাছাই করা কাপড় ও রঙের হিজাব।',2),
    ('women','khimar','Khimar','খিমার','Modest khimar styles.','শালীন খিমারের সংগ্রহ।',3),
    ('women','niqab','Niqab','নিকাব','Niqabs and face-covering essentials.','নিকাব ও প্রয়োজনীয় সামগ্রী।',4),
    ('women','jewellery','Jewellery','গয়না','Selected jewellery and accessories.','বাছাই করা গয়না ও অ্যাকসেসরিজ।',5),
    ('kids-baby','kidswear','Kidswear','শিশুদের পোশাক','Everyday clothing for children.','শিশুদের দৈনন্দিন পোশাক।',1),
    ('kids-baby','newborn-essentials','Newborn Essentials','নবজাতকের প্রয়োজনীয় সামগ্রী','Essentials for newborn babies.','নবজাতকের প্রয়োজনীয় সামগ্রী।',2),
    ('kids-baby','toys','Toys','খেলনা','Age-appropriate toys and play essentials.','বয়স উপযোগী খেলনা ও খেলার সামগ্রী।',3),
    ('kids-baby','feeding-care','Feeding & Care','ফিডিং ও যত্ন','Baby feeding and care essentials.','বেবি ফিডিং ও যত্নের সামগ্রী।',4)
)
insert into public.category_subcategories
  (category_id, slug, name, name_bn, description, description_bn, sort_order)
select c.id, s.slug, s.name, s.name_bn, s.description, s.description_bn, s.sort_order
from seed s
join public.categories c on c.slug = s.category_slug
on conflict do nothing;

commit;
