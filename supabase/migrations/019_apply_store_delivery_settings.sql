-- RAIFAORA: apply managed delivery settings to server-calculated orders.
-- STAGING ONLY. Production database must not be modified without explicit approval.

BEGIN;

CREATE OR REPLACE FUNCTION public.prepare_raifaora_order()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  line jsonb;
  product_row public.products%rowtype;
  qty integer;
  calculated bigint := 0;
  normalized jsonb := '[]'::jsonb;
  item_count integer;
  configured_charge integer := 80;
  free_minimum integer;
BEGIN
  IF pg_catalog.jsonb_typeof(NEW.items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Order items must be an array';
  END IF;
  item_count := pg_catalog.jsonb_array_length(NEW.items);
  IF item_count < 1 OR item_count > 30 THEN
    RAISE EXCEPTION 'Order must contain between 1 and 30 items';
  END IF;

  FOR line IN SELECT value FROM pg_catalog.jsonb_array_elements(NEW.items)
  LOOP
    IF pg_catalog.jsonb_typeof(line) IS DISTINCT FROM 'object'
       OR COALESCE(line->>'product_id', '') = ''
       OR COALESCE(line->>'quantity', '') !~ '^[0-9]{1,3}$' THEN
      RAISE EXCEPTION 'Invalid order item';
    END IF;
    qty := (line->>'quantity')::integer;
    IF qty < 1 OR qty > 100 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    SELECT * INTO product_row
    FROM public.products
    WHERE id = line->>'product_id'
      AND active = true
      AND COALESCE(is_demo, false) = false
      AND archived_at IS NULL
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'A selected product is unavailable';
    END IF;
    IF qty > product_row.stock THEN
      RAISE EXCEPTION 'Insufficient stock for %', product_row.name;
    END IF;

    calculated := calculated + (product_row.price::bigint * qty::bigint);
    IF calculated > 2147483567 THEN
      RAISE EXCEPTION 'Order subtotal exceeds the supported limit';
    END IF;

    normalized := normalized || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'product_id', product_row.id,
        'name', product_row.name,
        'unit_price', product_row.price,
        'quantity', qty
      )
    );
    UPDATE public.products SET stock = stock - qty WHERE id = product_row.id;
  END LOOP;

  SELECT
    COALESCE(NULLIF(s.delivery_settings->>'default_charge','')::integer,80),
    NULLIF(s.delivery_settings->>'free_delivery_minimum','')::integer
  INTO configured_charge, free_minimum
  FROM public.store_settings AS s
  WHERE s.singleton = true;

  configured_charge := COALESCE(configured_charge,80);
  IF configured_charge < 0 THEN
    RAISE EXCEPTION 'Invalid store delivery configuration';
  END IF;

  NEW.items := normalized;
  NEW.subtotal := calculated::integer;
  NEW.delivery_charge := CASE
    WHEN free_minimum IS NOT NULL AND calculated >= free_minimum THEN 0
    ELSE configured_charge
  END;
  NEW.total := calculated::integer + NEW.delivery_charge;
  NEW.status := 'pending';
  RETURN NEW;
END;
$function$;

COMMIT;
