-- RAIFAORA security fix: remove the legacy permissive public product policy.
-- PostgreSQL combines permissive policies with OR, so the legacy policy could
-- bypass the stricter storefront visibility conditions introduced later.
-- Keep the admin policy intact; only replace the public read policy.

begin;

drop policy if exists "Public can view active products" on public.products;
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

commit;
