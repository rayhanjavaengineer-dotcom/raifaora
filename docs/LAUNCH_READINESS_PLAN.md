# RAIFAORA Launch Readiness Plan

## Operating rule
All implementation and verification work happens on `audit/production-readiness-fixes` and the Staging Supabase project. Do not merge pull requests, deploy to Production, run Production migrations, or change Production environment variables without explicit owner approval.

## Environments
- Development: local feature work and automated checks.
- Staging: production-like integration testing with synthetic customers and test-only products.
- Production: customer-facing store and real customer/order data.

## Launch configuration
Keep launch-time changes data/configuration driven wherever practical:
- Store status: preparation / soft-launch / public-launch.
- Product visibility: active flag; demo products must be inactive before public launch.
- Product provenance: origin country and supplier evidence must be verified before making origin claims.
- Payment availability: only enable methods that have been operationally verified.
- Marketing tracking: enable only after consent/privacy notice and event validation.
- SEO/indexing: public indexing and sitemap should be enabled only for the approved public launch.

Never expose service-role keys or other secrets in browser code. Preview and Production environment variables must remain isolated.

## Release gates

### A. Storefront and accessibility
- Product cards use valid interactive semantics; no nested interactive controls.
- Wishlist has real add/remove behavior or is clearly unavailable (no dead control).
- Search, category filters, cart, product detail, mobile navigation and language switch work.
- Keyboard navigation, visible focus, labels, contrast and reduced-motion behavior pass.
- Mobile, tablet and desktop layouts are checked.

### B. Catalogue and product operations
- Demo catalogue is distinguishable from real catalogue in data and admin workflow.
- Public launch procedure deactivates demo products without deleting historical records.
- Real products require verified title, category, price, stock, SKU, image rights and origin evidence where claimed.
- API failure never silently substitutes demo products in Production.
- Empty, loading and error states are clear and recoverable.

### C. Orders and payments
- Server-side database prices and stock remain authoritative.
- Idempotency prevents duplicate order creation and duplicate stock decrement.
- COD and wallet validation reject inconsistent payment details.
- Wallet transfers are not described as automatically verified unless a real provider integration confirms them.
- Order status transitions and customer confirmation are tested.
- Test orders use synthetic details and are cleaned up in Staging.

### D. Reviews and trust
- Only eligible completed/delivered purchases can submit reviews, according to the approved policy.
- Review moderation, rate limiting/abuse protection and public visibility rules are tested.
- Ratings and bestseller labels are based on genuine, verified data.

### E. Security, reliability and operations
- RLS, grants, RPC permissions, SECURITY DEFINER search_path and input validation are re-audited.
- Backup and restore procedure is documented and tested where available.
- Error logging and operational monitoring are configured without exposing customer secrets.
- Production schema compatibility and migration order are reviewed before release.
- Rollback plan exists for frontend deployment and database changes.

### F. SEO and marketing
- Metadata, canonical URLs, robots rules, sitemap and structured product data are validated.
- Google Search Console ownership and sitemap submission are completed by the owner.
- Meta Pixel/CAPI and catalogue events are validated before paid campaigns.
- Privacy/cookie disclosures and marketing consent requirements are reviewed.
- Ad campaigns start only after stock, delivery coverage, returns policy, customer support and checkout are operational.

## Final launch sequence
1. Complete all Staging release gates.
2. Verify real product data, supplier provenance, image permissions, prices and stock.
3. Confirm business policies, delivery operations, customer support and payment account readiness.
4. Review and approve Production migrations and environment configuration.
5. Deploy the approved release and run smoke tests.
6. Enable public indexing and marketing tracking.
7. Begin a controlled soft launch, monitor orders/errors, then scale campaigns.

## Current implementation status
- Product-card semantics corrected; Wishlist add/remove, saved state and drawer implemented.
- Catalogue now fails closed: no local demo fallback, and checkout is blocked until the database catalogue loads.
- Known demo IDs are excluded unless the explicit Staging-only `VITE_DEMO_CATALOG_ENABLED=true` flag is enabled.
- Review submissions are gated behind `VITE_REVIEWS_ENABLED=true`; migration 008 adds unpublished-by-default moderation and a per-phone submission limit.
- GitHub Actions production build passed on the current source implementation. Functional browser smoke tests and database migration verification are still required.
- Apply migration 008 to Staging and add the two Preview-only flags before enabling the updated Staging review/demo workflow.
- Keep Production migrations, Production environment variables, PR merges and public launch approval separate.
