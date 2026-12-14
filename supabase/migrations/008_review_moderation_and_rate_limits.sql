-- RAIFAORA review safety: moderation by default, bounded public submissions.
-- Apply after migrations 001-007 in STAGING first. Existing published reviews
-- remain visible; all new reviews wait for manual moderation.

ALTER TABLE public.product_reviews
  ALTER COLUMN published SET DEFAULT false;

CREATE OR REPLACE FUNCTION public.submit_raifaora_product_review(
  p_order_code text,
  p_phone text,
  p_product_id text,
  p_rating integer,
  p_review_text text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  matched_order public.orders%rowtype;
  inserted_review public.product_reviews%rowtype;
  normalized_phone text;
  normalized_order_code text;
  normalized_product_id text;
  normalized_review text;
  recent_review_count integer;
BEGIN
  normalized_order_code := pg_catalog.btrim(COALESCE(p_order_code, ''));
  normalized_phone := pg_catalog.regexp_replace(COALESCE(p_phone, ''), '[[:space:]]', '', 'g');
  normalized_product_id := pg_catalog.btrim(COALESCE(p_product_id, ''));
  normalized_review := pg_catalog.btrim(COALESCE(p_review_text, ''));

  IF normalized_order_code = '' OR pg_catalog.length(normalized_order_code) > 40 THEN
    RAISE EXCEPTION 'Please provide a valid order reference';
  END IF;
  IF normalized_phone !~ '^01[3-9][0-9]{8}$' THEN
    RAISE EXCEPTION 'Please provide a valid Bangladesh mobile number';
  END IF;
  IF normalized_product_id = '' OR pg_catalog.length(normalized_product_id) > 100 THEN
    RAISE EXCEPTION 'Please select a valid product';
  END IF;
  IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5';
  END IF;
  IF pg_catalog.length(normalized_review) < 5 OR pg_catalog.length(normalized_review) > 1200 THEN
    RAISE EXCEPTION 'Review must be between 5 and 1200 characters';
  END IF;

  -- Serialize submissions per normalized phone to make the daily limit useful
  -- even when multiple requests arrive at nearly the same time.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(normalized_phone, 1)
  );

  SELECT count(*)::integer INTO recent_review_count
  FROM public.product_reviews r
  JOIN public.orders o ON o.id = r.order_id
  WHERE o.phone = normalized_phone
    AND r.created_at >= pg_catalog.now() - interval '24 hours';

  IF recent_review_count >= 3 THEN
    RAISE EXCEPTION 'Review limit reached. Please try again later';
  END IF;

  SELECT * INTO matched_order
  FROM public.orders
  WHERE order_code = normalized_order_code
    AND phone = normalized_phone
    AND status IN ('delivered', 'completed')
  LIMIT 1
  FOR SHARE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No delivered order matched those details';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(matched_order.items) AS item
    WHERE item->>'product_id' = normalized_product_id
  ) THEN
    RAISE EXCEPTION 'This product is not part of the matched order';
  END IF;

  INSERT INTO public.product_reviews(
    product_id, order_id, reviewer_name, rating, review_text, published
  )
  VALUES (
    normalized_product_id,
    matched_order.id,
    CASE
      WHEN pg_catalog.length(pg_catalog.btrim(matched_order.customer_name)) > 1
      THEN pg_catalog.left(pg_catalog.btrim(matched_order.customer_name), 1) || '•••'
      ELSE 'Verified customer'
    END,
    p_rating,
    normalized_review,
    false
  )
  RETURNING * INTO inserted_review;

  RETURN pg_catalog.jsonb_build_object(
    'id', inserted_review.id,
    'rating', inserted_review.rating,
    'status', 'pending_moderation'
  );
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'A review for this product has already been submitted for that order';
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_raifaora_product_review(text,text,text,integer,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_raifaora_product_review(text,text,text,integer,text) TO anon, authenticated;
