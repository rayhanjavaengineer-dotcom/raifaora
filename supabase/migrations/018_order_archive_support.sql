-- RAIFAORA order archive support. Apply to STAGING first.
-- Orders are retained for audit/history; this is a reversible soft archive.

BEGIN;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS archived_at timestamptz;

CREATE INDEX IF NOT EXISTS orders_admin_archived_queue_idx
  ON public.orders (archived_at, created_at DESC);

-- Existing order UPDATE privileges are column-scoped. Add only the archive
-- timestamp; keep all other protected columns restricted as before.
GRANT UPDATE (archived_at) ON public.orders TO authenticated;

COMMIT;
