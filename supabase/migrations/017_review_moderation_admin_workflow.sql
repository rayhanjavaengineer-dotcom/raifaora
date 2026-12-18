-- RAIFAORA review moderation workflow. Apply to STAGING first.
BEGIN;

ALTER TABLE public.product_reviews
  ADD COLUMN IF NOT EXISTS moderation_status text;

UPDATE public.product_reviews
SET moderation_status = CASE WHEN published THEN 'approved' ELSE 'pending' END
WHERE moderation_status IS NULL;

ALTER TABLE public.product_reviews
  ALTER COLUMN moderation_status SET DEFAULT 'pending',
  ALTER COLUMN moderation_status SET NOT NULL;

ALTER TABLE public.product_reviews
  DROP CONSTRAINT IF EXISTS product_reviews_moderation_status_check;

ALTER TABLE public.product_reviews
  ADD CONSTRAINT product_reviews_moderation_status_check
  CHECK (moderation_status IN ('pending', 'approved', 'rejected'));

-- Keep the legacy published flag aligned with moderation status.
UPDATE public.product_reviews
SET published = (moderation_status = 'approved')
WHERE published IS DISTINCT FROM (moderation_status = 'approved');

DROP POLICY IF EXISTS "Admins manage product reviews" ON public.product_reviews;
CREATE POLICY "Admins manage product reviews"
ON public.product_reviews
FOR ALL
TO authenticated
USING (public.is_raifaora_admin())
WITH CHECK (public.is_raifaora_admin());

GRANT SELECT, UPDATE ON public.product_reviews TO authenticated;
REVOKE INSERT, DELETE ON public.product_reviews FROM anon, authenticated;

COMMIT;
