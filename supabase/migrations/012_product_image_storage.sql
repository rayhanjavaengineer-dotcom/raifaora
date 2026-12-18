-- RAIFAORA product image storage for the Admin Product Manager.
-- Apply to STAGING only before testing image uploads.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'raifaora-products',
  'raifaora-products',
  true,
  8388608,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 8388608,
    allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view RAIFAORA product images" on storage.objects;
create policy "Public can view RAIFAORA product images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'raifaora-products');

drop policy if exists "RAIFAORA admins upload product images" on storage.objects;
create policy "RAIFAORA admins upload product images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'raifaora-products' and public.is_raifaora_admin());

drop policy if exists "RAIFAORA admins update product images" on storage.objects;
create policy "RAIFAORA admins update product images"
on storage.objects for update
to authenticated
using (bucket_id = 'raifaora-products' and public.is_raifaora_admin())
with check (bucket_id = 'raifaora-products' and public.is_raifaora_admin());

drop policy if exists "RAIFAORA admins delete product images" on storage.objects;
create policy "RAIFAORA admins delete product images"
on storage.objects for delete
to authenticated
using (bucket_id = 'raifaora-products' and public.is_raifaora_admin());

commit;
