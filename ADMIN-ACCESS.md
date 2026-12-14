# RAIFAORA Admin Access

## Private admin route

- Route: `/raifaora-control`
- Staging branch Preview URL (stable branch alias): https://raifaora-git-feature-admin-rea-52915b-rayhanjavaengineer-dotcom.vercel.app/raifaora-control
- Git branch: `feature/admin-ready-foundation`

## Important notes

- The admin entry point is intentionally absent from the customer-facing header, navigation, and footer.
- Open the route directly and sign in with the Google account approved in the RAIFAORA Admin Allowlist.
- Access is controlled by Supabase Admin Authorization. Knowing the URL alone does not grant access.
- The unique deployment hostname changes when a new Preview deployment is created. Use the branch alias above while the `feature/admin-ready-foundation` branch exists. If it stops working, open the latest Ready deployment for that branch in Vercel and append `/raifaora-control`.
- This document records Staging access only. Do not use this Preview URL as the Production admin URL.
- Production has not been changed or deployed as part of this work. Any Production change requires explicit approval.

## Quick reminder

Bookmark the current Preview URL in your browser as **RAIFAORA Admin Dashboard (Staging)**.
