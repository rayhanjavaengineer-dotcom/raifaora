# RAIFAORA Admin Access

## Private admin route

- Route: `/raifaora-control`
- Current Staging Preview URL: https://raifaora-ehl99kpqm-rayhanjavaengineer-dotcom.vercel.app/raifaora-control
- Git branch: `feature/admin-ready-foundation`

## Important notes

- The admin entry point is intentionally absent from the customer-facing header, navigation, and footer.
- Open the route directly and sign in with the Google account approved in the RAIFAORA Admin Allowlist.
- Access is controlled by Supabase Admin Authorization. Knowing the URL alone does not grant access.
- The full Preview deployment URL can change when a new Preview deployment is created. If this link stops working, open the latest Ready deployment for the `feature/admin-ready-foundation` branch in Vercel and append `/raifaora-control`.
- This document records Staging access only. Do not use this Preview URL as the Production admin URL.
- Production has not been changed or deployed as part of this work. Any Production change requires explicit approval.

## Quick reminder

Bookmark the current Preview URL in your browser as **RAIFAORA Admin Dashboard (Staging)**.
