# RAIFAORA Staging Operations Runbook

This runbook applies to the `audit/production-readiness-fixes` Preview deployment and the dedicated **raifaora-staging** Supabase project only. Do not run these steps against Production without separate approval.

## 1. Catalogue safety

- The storefront starts with an empty catalogue and waits for Supabase.
- If the catalogue API is missing or fails, the storefront displays an error state; it does not substitute local demo products.
- Checkout is blocked unless the live catalogue has loaded successfully.
- Keep demo rows in Staging for testing. Before public launch, deactivate only the known demo IDs after reviewing the production data:
  ```sql
  update public.products
  set active = false
  where id between 'RAI-BD-001' and 'RAI-BD-050';
  ``
- Do not delete demo rows; historical order references must remain intact.
- Add real products with new stable IDs/SKUs, verified price, stock, product images with commercial-use permission, and documented supplier/origin evidence.

## 2. Apply review moderation migration in Staging

Apply migrations in order. Migration `008_review_moderation_and_rate_limits.sql` comes after `007_secure_order_idempotency_and_payment_validation.sql`.

Migration 008:
- Keeps existing published reviews visible.
- Makes new reviews unpublished by default.
- Requires a matching delivered/completed order, phone and product.
- Limits a normalized phone number to three review submissions per rolling 24 hours.
- Uses an empty SECURITY DEFINER search path and returns `pending_moderation`.

After applying, verify the function and default:
```sql
select
  p.proname,
  p.prosecdef as security_definer,
  p.proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'submit_raifaora_product_review';

select column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'product_reviews'
  and column_name = 'published';
``

## 3. Review moderation

The public storefront cannot publish reviews. Inspect pending reviews in the Supabase Staging SQL editor:

```sql
select
  r.id,
  r.product_id,
  r.reviewer_name,
  r.rating,
  r.review_text,
  r.created_at,
  o.order_code,
  o.status
from public.product_reviews r
join public.orders o on o.id = r.order_id
where r.published = false
order by r.created_at asc;
``

Only after manually checking the matching order and review content, publish an individual review:

```sql
update public.product_reviews
set published = true
where id = '<REVIEW_UUID>'
  and published = false;
``

Replace the placeholder with the exact reviewed UUID. Never publish based only on a screenshot or customer claim.

## 4. Enable review submission in the Staging Preview

Only after migration 008 is successfully applied to Staging:
1. Open Vercel project `raifaora` → Settings → Environment Variables.
2. Add `VITE_DEMO_CATALOG_ENABLED` with value `true` so only the Staging Preview can display its demo records.
3. Add `VITE_REVIEWS_ENABLED` with value `true` only after migration 008 has been applied successfully to Staging.
4. Scope both variables only to Preview and the branch `audit/production-readiness-fixes`.
5. Redeploy the latest Preview deployment.
6. Leave both Production values unset/false. Production filters known demo product IDs even if they are accidentally left active.

Do not share or paste Supabase keys into chat. The anon key is public browser configuration; service-role/secret keys must never be placed in any `VITE_*` variable.

## 5. Preview smoke tests

- Catalogue loads from Staging and shows only the approved five departments.
- Simulate a catalogue/API failure in a safe test environment: no demo fallback; order submission is blocked.
- Wishlist add/remove persists after reload and opens from the header.
- Product details, Add to Bag, cart quantity and checkout work.
- Checkout creates an order only in Staging, uses database prices/stock, and is idempotent.
- Reviews are accepted only for delivered/completed orders and remain unpublished until moderation.
- Confirm the test orders/products are cleaned up after testing.

## 6. Production launch is a separate approval

Do not merge either Draft PR, run Production migrations, change Production environment variables, activate real products, enable public indexing, or start paid marketing until the owner approves the complete release checklist.
