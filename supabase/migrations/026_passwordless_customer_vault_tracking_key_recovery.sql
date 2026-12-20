-- RAIFAORA passwordless private customer vault and recoverable secure tracking keys.
-- Apply to STAGING only. Existing order/tracking RPCs and Admin access remain unchanged.
BEGIN;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_vault_hash text,
  ADD COLUMN IF NOT EXISTS customer_history_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS tracking_token_ciphertext bytea;

CREATE INDEX IF NOT EXISTS orders_customer_vault_history_idx
  ON public.orders (customer_vault_hash, created_at DESC)
  WHERE customer_vault_hash IS NOT NULL;

-- Link requires BOTH independent 256-bit secrets: the order's existing tracking key
-- and the browser vault key. Store only a hash of the vault key and an encrypted
-- copy of the tracking key. The raw tracking key is never stored in plaintext.
CREATE OR REPLACE FUNCTION public.link_raifaora_order_to_vault(
  p_order_code text,
  p_tracking_token text,
  p_vault_token text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  tracking_hash text;
  vault_hash text;
  target_order public.orders%ROWTYPE;
BEGIN
  IF COALESCE(p_order_code, '') = ''
     OR COALESCE(p_tracking_token, '') !~ '^[A-Za-z0-9_-]{43}$'
     OR COALESCE(p_vault_token, '') !~ '^[A-Za-z0-9_-]{43}$' THEN
    RETURN pg_catalog.jsonb_build_object('linked', false);
  END IF;

  tracking_hash := pg_catalog.encode(
    extensions.digest(pg_catalog.convert_to(p_tracking_token, 'UTF8'), 'sha256'),
    'hex'
  );
  vault_hash := pg_catalog.encode(
    extensions.digest(pg_catalog.convert_to(p_vault_token, 'UTF8'), 'sha256'),
    'hex'
  );

  SELECT * INTO target_order
  FROM public.orders
  WHERE order_code = p_order_code
    AND tracking_token_hash = tracking_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN pg_catalog.jsonb_build_object('linked', false);
  END IF;

  IF target_order.customer_vault_hash IS NOT NULL
     AND target_order.customer_vault_hash <> vault_hash THEN
    RETURN pg_catalog.jsonb_build_object('linked', false);
  END IF;

  UPDATE public.orders
  SET customer_vault_hash = vault_hash,
      customer_history_expires_at = COALESCE(
        customer_history_expires_at,
        created_at + interval '30 days'
      ),
      tracking_token_ciphertext = extensions.pgp_sym_encrypt(
        p_tracking_token,
        p_vault_token
      )
  WHERE id = target_order.id;

  RETURN pg_catalog.jsonb_build_object(
    'linked', true,
    'order_code', target_order.order_code,
    'history_expires_at', target_order.created_at + interval '30 days'
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.link_raifaora_order_to_vault(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.link_raifaora_order_to_vault(text, text, text) TO anon, authenticated;

-- Possession of the 256-bit vault key is the sole access credential.
-- The customer-facing history expires 30 days after order placement.
-- The underlying order and tracking-event records are NOT deleted.
CREATE OR REPLACE FUNCTION public.get_raifaora_private_vault(p_vault_token text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  vault_hash text;
  result_orders jsonb;
BEGIN
  IF COALESCE(p_vault_token, '') !~ '^[A-Za-z0-9_-]{43}$' THEN
    RETURN pg_catalog.jsonb_build_object('found', false, 'orders', '[]'::jsonb);
  END IF;

  vault_hash := pg_catalog.encode(
    extensions.digest(pg_catalog.convert_to(p_vault_token, 'UTF8'), 'sha256'),
    'hex'
  );

  SELECT COALESCE(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'order_code', o.order_code,
        'created_at', o.created_at,
        'status', o.status,
        'payment_method', o.payment_method,
        'payment_status', o.payment_status,
        'shipping_provider', o.shipping_provider,
        'tracking_number', o.tracking_number,
        'items', o.items,
        'subtotal', o.subtotal,
        'delivery_charge', o.delivery_charge,
        'total', o.total,
        'history_expires_at', o.customer_history_expires_at,
        'tracking_key',
          CASE
            WHEN lower(o.status) = 'delivered' THEN NULL
            WHEN o.tracking_token_ciphertext IS NULL THEN NULL
            ELSE extensions.pgp_sym_decrypt(o.tracking_token_ciphertext, p_vault_token)
          END,
        'events',
          COALESCE(
            (
              SELECT pg_catalog.jsonb_agg(
                pg_catalog.jsonb_build_object(
                  'id', e.id,
                  'stage', e.stage,
                  'event_at', e.event_at,
                  'location_label', e.location_label,
                  'customer_note', e.customer_note
                )
                ORDER BY e.event_at ASC, e.created_at ASC
              )
              FROM public.order_tracking_events AS e
              WHERE e.order_id = o.id
                AND e.customer_visible = true
            ),
            '[]'::jsonb
          )
      )
      ORDER BY o.created_at DESC
    ),
    '[]'::jsonb
  )
  INTO result_orders
  FROM public.orders AS o
  WHERE o.customer_vault_hash = vault_hash
    AND o.customer_history_expires_at > pg_catalog.now();

  RETURN pg_catalog.jsonb_build_object(
    'found', true,
    'orders', result_orders
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.get_raifaora_private_vault(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_raifaora_private_vault(text) TO anon, authenticated;

COMMIT;
