-- RAIFAORA private customer order tracking without SMS, customer accounts, or public order reads.
-- Apply to the STAGING Supabase project only. Existing orders and admin access remain unchanged.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tracking_token_hash text;

CREATE UNIQUE INDEX IF NOT EXISTS orders_tracking_token_hash_uidx
  ON public.orders (tracking_token_hash)
  WHERE tracking_token_hash IS NOT NULL;

-- RAIFAORA order hardening: idempotency, strict server-side validation, safe trigger path.
-- Apply to STAGING first. Wallet payments remain pending until manually verified.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS idempotency_key uuid,
  ADD COLUMN IF NOT EXISTS request_fingerprint text;

CREATE UNIQUE INDEX IF NOT EXISTS orders_idempotency_key_uidx
  ON public.orders (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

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
    WHERE id = line->>'product_id' AND active = true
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

  NEW.items := normalized;
  NEW.subtotal := calculated::integer;
  NEW.delivery_charge := 80;
  NEW.total := calculated::integer + 80;
  NEW.status := 'pending';
  RETURN NEW;
END;
$function$;

DROP FUNCTION IF EXISTS public.submit_raifaora_order(jsonb);

CREATE FUNCTION public.submit_raifaora_order(p_order jsonb, p_idempotency_key uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  created_order public.orders%rowtype;
  normalized_phone text;
  normalized_sender text;
  normalized_transaction text;
  normalized_payment text;
  request_hash text;
  tracking_token text;
  item_count integer;
BEGIN
  IF p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'A valid order request key is required';
  END IF;
  IF pg_catalog.jsonb_typeof(p_order) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Invalid order payload';
  END IF;
  tracking_token := COALESCE(p_order->>'tracking_token', '');
  IF tracking_token !~ '^[A-Za-z0-9_-]{43}

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_idempotency_key::text, 0)
  );
  request_hash := pg_catalog.md5(p_order::text);

  SELECT * INTO created_order
  FROM public.orders
  WHERE idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF created_order.request_fingerprint IS DISTINCT FROM request_hash THEN
      RAISE EXCEPTION 'This order request key was already used with different details';
    END IF;
    RETURN pg_catalog.jsonb_build_object(
      'order_code', created_order.order_code,
      'items', created_order.items,
      'subtotal', created_order.subtotal,
      'delivery_charge', created_order.delivery_charge,
      'total', created_order.total,
      'status', created_order.status,
      'payment_method', created_order.payment_method,
      'payment_sender', created_order.payment_sender,
      'payment_transaction_id', created_order.payment_transaction_id,
      'tracking_token', tracking_token,
      'idempotent_replay', true
    );
  END IF;

  IF pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'customer_name', ''))) < 2
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'customer_name', ''))) > 120 THEN
    RAISE EXCEPTION 'Please provide a valid customer name';
  END IF;
  normalized_phone := pg_catalog.regexp_replace(COALESCE(p_order->>'phone', ''), '[[:space:]]', '', 'g');
  IF normalized_phone !~ '^01[3-9][0-9]{8}$' THEN
    RAISE EXCEPTION 'Please provide a valid Bangladesh mobile number';
  END IF;

  IF pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'district', ''))) < 2
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'district', ''))) > 100
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'area', ''))) < 2
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'area', ''))) > 120
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'address', ''))) < 5
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'address', ''))) > 500 THEN
    RAISE EXCEPTION 'Please complete a valid delivery address';
  END IF;
  IF pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'note', ''))) > 500 THEN
    RAISE EXCEPTION 'Order note is too long';
  END IF;

  normalized_payment := pg_catalog.lower(pg_catalog.btrim(COALESCE(p_order->>'payment_method', '')));
  IF normalized_payment NOT IN ('cod', 'bkash', 'nagad', 'rocket', 'upay') THEN
    RAISE EXCEPTION 'Unsupported payment method';
  END IF;
  normalized_sender := pg_catalog.regexp_replace(COALESCE(p_order->>'payment_sender', ''), '[[:space:]]', '', 'g');
  normalized_transaction := pg_catalog.btrim(COALESCE(p_order->>'payment_transaction_id', ''));

  IF normalized_payment = 'cod' THEN
    IF normalized_sender <> '' OR normalized_transaction <> '' THEN
      RAISE EXCEPTION 'Cash on Delivery must not include wallet payment details';
    END IF;
    normalized_sender := NULL;
    normalized_transaction := NULL;
  ELSE
    -- Both may be empty when the customer has not paid yet; otherwise require both.
    IF (normalized_sender = '') <> (normalized_transaction = '') THEN
      RAISE EXCEPTION 'Wallet sender number and transaction ID must be provided together';
    END IF;
    IF normalized_sender <> '' THEN
      IF normalized_sender !~ '^01[3-9][0-9]{8}$' THEN
        RAISE EXCEPTION 'Please provide a valid Bangladesh wallet sender number';
      END IF;
      IF pg_catalog.length(normalized_transaction) < 4
         OR pg_catalog.length(normalized_transaction) > 100
         OR normalized_transaction !~ '^[A-Za-z0-9._-]+$' THEN
        RAISE EXCEPTION 'Please provide a valid wallet transaction ID';
      END IF;
    ELSE
      normalized_sender := NULL;
      normalized_transaction := NULL;
    END IF;
  END IF;

  IF pg_catalog.jsonb_typeof(p_order->'items') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Order items must be an array';
  END IF;
  item_count := pg_catalog.jsonb_array_length(p_order->'items');
  IF item_count < 1 OR item_count > 30 THEN
    RAISE EXCEPTION 'Order must contain between 1 and 30 items';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(p_order->'items') AS item
    WHERE pg_catalog.jsonb_typeof(item) IS DISTINCT FROM 'object'
       OR COALESCE(item->>'product_id', '') = ''
       OR COALESCE(item->>'quantity', '') !~ '^[0-9]{1,3}$'
       OR CASE
            WHEN COALESCE(item->>'quantity', '') ~ '^[0-9]{1,3}$'
            THEN (item->>'quantity')::integer NOT BETWEEN 1 AND 100
            ELSE true
          END
  ) THEN
    RAISE EXCEPTION 'One or more order items are invalid';
  END IF;
  IF EXISTS (
    SELECT item->>'product_id'
    FROM pg_catalog.jsonb_array_elements(p_order->'items') AS item
    GROUP BY item->>'product_id'
    HAVING pg_catalog.count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate product lines are not allowed';
  END IF;

  INSERT INTO public.orders (
    customer_name, phone, district, area, address, note,
    payment_method, payment_sender, payment_transaction_id,
    items, idempotency_key, request_fingerprint, tracking_token_hash
  ) VALUES (
    pg_catalog.btrim(p_order->>'customer_name'),
    normalized_phone,
    pg_catalog.btrim(p_order->>'district'),
    pg_catalog.btrim(p_order->>'area'),
    pg_catalog.btrim(p_order->>'address'),
    NULLIF(pg_catalog.btrim(COALESCE(p_order->>'note', '')), ''),
    normalized_payment,
    NULLIF(normalized_sender, ''),
    NULLIF(normalized_transaction, ''),
    p_order->'items',
    p_idempotency_key,
    request_hash,
    pg_catalog.encode(public.digest(pg_catalog.convert_to(tracking_token, 'UTF8'), 'sha256'), 'hex')
  )
  RETURNING * INTO created_order;

  RETURN pg_catalog.jsonb_build_object(
    'order_code', created_order.order_code,
    'items', created_order.items,
    'subtotal', created_order.subtotal,
    'delivery_charge', created_order.delivery_charge,
    'total', created_order.total,
    'status', created_order.status,
    'payment_method', created_order.payment_method,
    'payment_sender', created_order.payment_sender,
    'payment_transaction_id', created_order.payment_transaction_id,
    'tracking_token', tracking_token,
    'idempotent_replay', false
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_raifaora_order(jsonb, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_raifaora_order(jsonb, uuid) TO anon, authenticated;
REVOKE INSERT ON public.orders FROM anon, authenticated;
 THEN
    RAISE EXCEPTION 'A valid secure tracking key is required';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_idempotency_key::text, 0)
  );
  request_hash := pg_catalog.md5(p_order::text);

  SELECT * INTO created_order
  FROM public.orders
  WHERE idempotency_key = p_idempotency_key
  FOR UPDATE;
  IF FOUND THEN
    IF created_order.request_fingerprint IS DISTINCT FROM request_hash THEN
      RAISE EXCEPTION 'This order request key was already used with different details';
    END IF;
    RETURN pg_catalog.jsonb_build_object(
      'order_code', created_order.order_code,
      'items', created_order.items,
      'subtotal', created_order.subtotal,
      'delivery_charge', created_order.delivery_charge,
      'total', created_order.total,
      'status', created_order.status,
      'payment_method', created_order.payment_method,
      'payment_sender', created_order.payment_sender,
      'payment_transaction_id', created_order.payment_transaction_id,
      'idempotent_replay', true
    );
  END IF;

  IF pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'customer_name', ''))) < 2
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'customer_name', ''))) > 120 THEN
    RAISE EXCEPTION 'Please provide a valid customer name';
  END IF;
  normalized_phone := pg_catalog.regexp_replace(COALESCE(p_order->>'phone', ''), '[[:space:]]', '', 'g');
  IF normalized_phone !~ '^01[3-9][0-9]{8}$' THEN
    RAISE EXCEPTION 'Please provide a valid Bangladesh mobile number';
  END IF;

  IF pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'district', ''))) < 2
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'district', ''))) > 100
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'area', ''))) < 2
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'area', ''))) > 120
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'address', ''))) < 5
     OR pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'address', ''))) > 500 THEN
    RAISE EXCEPTION 'Please complete a valid delivery address';
  END IF;
  IF pg_catalog.length(pg_catalog.btrim(COALESCE(p_order->>'note', ''))) > 500 THEN
    RAISE EXCEPTION 'Order note is too long';
  END IF;

  normalized_payment := pg_catalog.lower(pg_catalog.btrim(COALESCE(p_order->>'payment_method', '')));
  IF normalized_payment NOT IN ('cod', 'bkash', 'nagad', 'rocket', 'upay') THEN
    RAISE EXCEPTION 'Unsupported payment method';
  END IF;
  normalized_sender := pg_catalog.regexp_replace(COALESCE(p_order->>'payment_sender', ''), '[[:space:]]', '', 'g');
  normalized_transaction := pg_catalog.btrim(COALESCE(p_order->>'payment_transaction_id', ''));

  IF normalized_payment = 'cod' THEN
    IF normalized_sender <> '' OR normalized_transaction <> '' THEN
      RAISE EXCEPTION 'Cash on Delivery must not include wallet payment details';
    END IF;
    normalized_sender := NULL;
    normalized_transaction := NULL;
  ELSE
    -- Both may be empty when the customer has not paid yet; otherwise require both.
    IF (normalized_sender = '') <> (normalized_transaction = '') THEN
      RAISE EXCEPTION 'Wallet sender number and transaction ID must be provided together';
    END IF;
    IF normalized_sender <> '' THEN
      IF normalized_sender !~ '^01[3-9][0-9]{8}$' THEN
        RAISE EXCEPTION 'Please provide a valid Bangladesh wallet sender number';
      END IF;
      IF pg_catalog.length(normalized_transaction) < 4
         OR pg_catalog.length(normalized_transaction) > 100
         OR normalized_transaction !~ '^[A-Za-z0-9._-]+$' THEN
        RAISE EXCEPTION 'Please provide a valid wallet transaction ID';
      END IF;
    ELSE
      normalized_sender := NULL;
      normalized_transaction := NULL;
    END IF;
  END IF;

  IF pg_catalog.jsonb_typeof(p_order->'items') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Order items must be an array';
  END IF;
  item_count := pg_catalog.jsonb_array_length(p_order->'items');
  IF item_count < 1 OR item_count > 30 THEN
    RAISE EXCEPTION 'Order must contain between 1 and 30 items';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(p_order->'items') AS item
    WHERE pg_catalog.jsonb_typeof(item) IS DISTINCT FROM 'object'
       OR COALESCE(item->>'product_id', '') = ''
       OR COALESCE(item->>'quantity', '') !~ '^[0-9]{1,3}$'
       OR CASE
            WHEN COALESCE(item->>'quantity', '') ~ '^[0-9]{1,3}$'
            THEN (item->>'quantity')::integer NOT BETWEEN 1 AND 100
            ELSE true
          END
  ) THEN
    RAISE EXCEPTION 'One or more order items are invalid';
  END IF;
  IF EXISTS (
    SELECT item->>'product_id'
    FROM pg_catalog.jsonb_array_elements(p_order->'items') AS item
    GROUP BY item->>'product_id'
    HAVING pg_catalog.count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate product lines are not allowed';
  END IF;

  INSERT INTO public.orders (
    customer_name, phone, district, area, address, note,
    payment_method, payment_sender, payment_transaction_id,
    items, idempotency_key, request_fingerprint
  ) VALUES (
    pg_catalog.btrim(p_order->>'customer_name'),
    normalized_phone,
    pg_catalog.btrim(p_order->>'district'),
    pg_catalog.btrim(p_order->>'area'),
    pg_catalog.btrim(p_order->>'address'),
    NULLIF(pg_catalog.btrim(COALESCE(p_order->>'note', '')), ''),
    normalized_payment,
    NULLIF(normalized_sender, ''),
    NULLIF(normalized_transaction, ''),
    p_order->'items',
    p_idempotency_key,
    request_hash
  )
  RETURNING * INTO created_order;

  RETURN pg_catalog.jsonb_build_object(
    'order_code', created_order.order_code,
    'items', created_order.items,
    'subtotal', created_order.subtotal,
    'delivery_charge', created_order.delivery_charge,
    'total', created_order.total,
    'status', created_order.status,
    'payment_method', created_order.payment_method,
    'payment_sender', created_order.payment_sender,
    'payment_transaction_id', created_order.payment_transaction_id,
    'idempotent_replay', false
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_raifaora_order(jsonb, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_raifaora_order(jsonb, uuid) TO anon, authenticated;
REVOKE INSERT ON public.orders FROM anon, authenticated;


-- Resolve only the order associated with an unguessable private tracking key.
-- No customer name, phone, street address, payment identifiers, or admin notes are returned.
CREATE OR REPLACE FUNCTION public.get_raifaora_order_tracking(p_tracking_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $tracking$
DECLARE
  tracked_order public.orders%rowtype;
  token_hash text;
BEGIN
  IF COALESCE(p_tracking_token, '') !~ '^[A-Za-z0-9_-]{43}$' THEN
    RETURN pg_catalog.jsonb_build_object('found', false);
  END IF;
  token_hash := pg_catalog.encode(
    public.digest(pg_catalog.convert_to(p_tracking_token, 'UTF8'), 'sha256'),
    'hex'
  );
  SELECT * INTO tracked_order
  FROM public.orders
  WHERE tracking_token_hash = token_hash
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN pg_catalog.jsonb_build_object('found', false);
  END IF;
  RETURN pg_catalog.jsonb_build_object(
    'found', true,
    'order_code', tracked_order.order_code,
    'created_at', tracked_order.created_at,
    'status', tracked_order.status,
    'payment_status', tracked_order.payment_status,
    'tracking_number', tracked_order.tracking_number,
    'shipping_provider', tracked_order.shipping_provider,
    'items', tracked_order.items,
    'subtotal', tracked_order.subtotal,
    'delivery_charge', tracked_order.delivery_charge,
    'total', tracked_order.total
  );
END;
$tracking$;

REVOKE ALL ON FUNCTION public.get_raifaora_order_tracking(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_raifaora_order_tracking(text) TO anon, authenticated;
