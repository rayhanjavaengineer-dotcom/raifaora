-- RAIFAORA STAGING ONLY: five test products for storefront and order/admin QA.
-- These are sample listings, not verified supplier inventory. Apply ONLY to the
-- Staging Supabase project (kkoqjmgttzqovzkxylna), never Production.
-- Re-running this migration is safe and resets these five QA SKUs to known stock.

begin;

insert into public.products
  (id, name, category, price, old_price, image, description, stock, active,
   is_demo, featured, sort_order, low_stock_threshold, attributes)
values
  (
    'RAI-STG-KIT-001',
    'Signature Stainless Steel Cookware Set',
    'Kitchen',
    3290, 3990,
    'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=1100&q=85',
    'Premium-look everyday cookware set sample for RAIFAORA Staging order testing. Staging sample only; supplier, exact specification and live availability must be verified before launch.',
    12, true, false, true, 1, 3,
    '{"qa_sample":true,"department":"Kitchen","origin_verified":false}'::jsonb
  ),
  (
    'RAI-STG-BED-001',
    'Luxury Cotton Bedding Collection',
    'Bedroom',
    2890, 3490,
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=85',
    'Elegant bedroom textile sample for RAIFAORA Staging order testing. Staging sample only; fabric composition, dimensions, supplier and live availability must be verified before launch.',
    10, true, false, true, 2, 3,
    '{"qa_sample":true,"department":"Bedroom","origin_verified":false}'::jsonb
  ),
  (
    'RAI-STG-MEN-001',
    'Heritage Embroidered Cotton Panjabi',
    'Men',
    2490, 2990,
    'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1100&q=85',
    'Premium traditional menswear sample for RAIFAORA Staging order testing. Staging sample only; fabric, sizes, supplier and live availability must be verified before launch.',
    8, true, false, true, 3, 2,
    '{"qa_sample":true,"department":"Men","origin_verified":false}'::jsonb
  ),
  (
    'RAI-STG-WOM-001',
    'Elegant Modest Wear Abaya',
    'Women',
    2790, 3290,
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1100&q=85',
    'Refined modest-fashion sample for RAIFAORA Staging order testing. Staging sample only; fabric, size range, supplier and live availability must be verified before launch.',
    9, true, false, true, 4, 2,
    '{"qa_sample":true,"department":"Women","origin_verified":false}'::jsonb
  ),
  (
    'RAI-STG-KID-001',
    'Organic Cotton Baby Essentials Set',
    'Kids & Baby',
    1190, 1490,
    'https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=1100&q=85',
    'Soft babywear collection sample for RAIFAORA Staging order testing. Staging sample only; material certification, sizes, supplier and live availability must be verified before launch.',
    10, true, false, true, 5, 3,
    '{"qa_sample":true,"department":"Kids & Baby","origin_verified":false}'::jsonb
  )
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  old_price = excluded.old_price,
  image = excluded.image,
  description = excluded.description,
  stock = excluded.stock,
  active = true,
  is_demo = false,
  archived_at = null,
  featured = true,
  sort_order = excluded.sort_order,
  low_stock_threshold = excluded.low_stock_threshold,
  attributes = excluded.attributes,
  updated_at = now();

commit;

-- Verification: should return exactly five RAIFAORA Staging QA products.
select id, sku, name, category, price, stock, active, is_demo
from public.products
where id like 'RAI-STG-%'
order by sort_order;
