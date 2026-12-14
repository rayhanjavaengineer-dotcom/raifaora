-- RAIFAORA Staging/production-safe public catalogue read policy.
-- Public visitors may read only active, non-demo, non-archived products.
-- Admins retain their separate policy to manage and inspect all products.

begin;

drop policy if exists "Public can view active storefront products" on public.products;
create policy "Public can view active storefront products"
on public.products
for select
to anon, authenticated
using (
  active = true
  and coalesce(is_demo, false) = false
  and archived_at is null
);

grant select on public.products to anon, authenticated;

commit;
