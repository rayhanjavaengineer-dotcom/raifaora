# RAIFAORA admin-ready foundation

## Purpose

Prepare the existing storefront and Supabase schema for a later full Admin Dashboard without replacing the current checkout or exposing privileged credentials.

## Migration

Apply `supabase/migrations/009_admin_ready_commerce_foundation.sql` to the **RAIFAORA Staging** Supabase project first.

This migration:
- Adds an email allowlist backed by confirmed Supabase Auth users.
- Adds a server-side admin check; the browser cannot grant itself admin access.
- Seeds `rayhan.java.engineer@gmail.com` as the initial `super_admin` allowlist email.
- Adds product archive/demo/featured/sort/attributes metadata and product image gallery rows.
- Adds database-managed categories, homepage slides, public store settings, editable pages and coupons.
- Extends order/payment lifecycle states and adds demo, payment, shipping and admin-note fields.
- Grants authenticated admins limited order-operation columns; customer order data remains unavailable to anonymous users.
- Adds an admin activity log that avoids copying customer PII.
- Provides archive/restore RPCs instead of hard-deleting products referenced by historical orders.

## Important deployment gate

The migration file being committed does **not** mean it has been applied to Supabase. Apply and verify it in Staging before enabling any frontend reads or admin actions that depend on these tables/columns.

The current checkout RPC in migration 007 remains the order-creation path. Do not bypass it with direct browser inserts. Five test orders must later be created through the real checkout in Staging and explicitly tagged as demo/test.

## Supabase Auth setup still required

1. In the Staging Supabase project, confirm the Google provider is enabled and its OAuth callback is configured as:
   `https://kkoqjmgttzqovzkxylna.supabase.co/auth/v1/callback`
2. Add the Staging and Preview URLs to Supabase Auth's allowed redirect URLs.
3. Verify the admin can sign in with the allowlisted email and that Supabase marks the email as confirmed.
4. GitHub OAuth is optional. It must be configured separately in Supabase and must return the same confirmed email; an ordinary GitHub sign-in outside Supabase does not grant admin access.
5. Never put the Supabase service-role key or OAuth client secret in Vite `VITE_*` variables or browser code.

## Remaining implementation work

- Apply and test this migration in Staging.
- Add Supabase Auth client/session handling and a protected Admin entry point.
- Build product/category/order/content/settings/coupon/report screens against the policies above.
- Add demo-order creation and demo-only cleanup controls.
- Run checkout, RLS, admin-role, mobile and accessibility tests.
- Only after Staging approval, merge/promote to Production.
