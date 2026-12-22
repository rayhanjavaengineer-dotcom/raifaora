-- RAIFAORA: least-privilege access for public store settings.
-- Public storefront reads only the fields it actually requests.
-- Authenticated admins retain full read access through the admin-only RLS policy.
-- Apply to Staging first; do not run against Production without explicit approval.

begin;

-- Remove broad table grants (including TRUNCATE, REFERENCES and TRIGGER).
revoke all privileges on table public.store_settings from anon, authenticated;

-- Also clear any separately granted column privileges before rebuilding the
-- intended access. This keeps the migration safe if grants were previously
-- made at column level.
revoke select (
  singleton, store_name, tagline, tagline_bn, support_phone, whatsapp_number,
  contact_email, currency_code, delivery_settings, public_payment_settings,
  maintenance_mode, updated_at
) on table public.store_settings from anon, authenticated;

revoke update (
  singleton, store_name, tagline, tagline_bn, support_phone, whatsapp_number,
  contact_email, currency_code, delivery_settings, public_payment_settings,
  maintenance_mode, updated_at
) on table public.store_settings from anon, authenticated;

revoke references (
  singleton, store_name, tagline, tagline_bn, support_phone, whatsapp_number,
  contact_email, currency_code, delivery_settings, public_payment_settings,
  maintenance_mode, updated_at
) on table public.store_settings from anon, authenticated;

-- Public storefront App.jsx currently requests these columns and filters on
-- singleton. Do not expose contact_email, currency_code or payment settings
-- until the public UI explicitly needs them.
grant select (
  singleton,
  store_name,
  tagline,
  tagline_bn,
  support_phone,
  whatsapp_number,
  delivery_settings,
  maintenance_mode
) on table public.store_settings to anon;

-- Only authenticated Admins can see the complete settings row. The RLS policy
-- "Admins manage store settings" enforces is_raifaora_admin().
grant select on table public.store_settings to authenticated;

-- Match the Store Settings form's PATCH payload; RLS still restricts updates
-- to active RAIFAORA admins.
grant update (
  store_name,
  tagline,
  tagline_bn,
  support_phone,
  whatsapp_number,
  contact_email,
  delivery_settings,
  maintenance_mode,
  updated_at
) on table public.store_settings to authenticated;

-- The public read policy must not apply to authenticated non-admin users.
drop policy if exists "Public can view store settings" on public.store_settings;
create policy "Public can view store settings"
on public.store_settings
for select
to anon
using (true);

commit;
