-- RAIFAORA customer accounts and private order ownership.
-- Apply to STAGING only. Existing guest checkout and secure tracking remain supported.

BEGIN;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_user_id uuid
    REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS customer_linked_at timestamptz;

CREATE INDEX IF NOT EXISTS orders_customer_history_idx
  ON public.orders (customer_user_id, created_at DESC)
  WHERE customer_user_id IS NOT NULL;

-- Authenticated checkouts are linked by the database, never by a browser-supplied user ID.
CREATE OR REPLACE FUNCTION public.attach_raifaora_customer_to_order()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.customer_user_id := auth.uid();
  NEW.customer_linked_at := CASE
    WHEN auth.uid() IS NULL THEN NULL
    ELSE pg_catalog.now()
  END;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS orders_attach_customer_account ON public.orders;
CREATE TRIGGER orders_attach_customer_account
BEFORE INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.attach_raifaora_customer_to_order();

-- Existing guest orders can only be claimed by someone who possesses that order's
-- unguessable 43-character Secure Tracking Key. No phone-number matching is used.
CREATE OR REPLACE FUNCTION public.claim_raifaora_guest_order(p_tracking_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
  token_hash text;
  target_order public.orders%ROWTYPE;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Customer sign-in is required' USING ERRCODE = '28000';
  END IF;

  IF COALESCE(p_tracking_token, '') !~ '^[A-Za-z0-9_-]{43}$' THEN
    RETURN pg_catalog.jsonb_build_object('claimed', false);
  END IF;

  token_hash := pg_catalog.encode(
    extensions.digest(pg_catalog.convert_to(p_tracking_token, 'UTF8'), 'sha256'),
    'hex'
  );

  SELECT * INTO target_order
  FROM public.orders
  WHERE tracking_token_hash = token_hash
  FOR UPDATE;

  IF NOT FOUND OR (
    target_order.customer_user_id IS NOT NULL
    AND target_order.customer_user_id <> current_user_id
  ) THEN
    RETURN pg_catalog.jsonb_build_object('claimed', false);
  END IF;

  IF target_order.customer_user_id IS NULL THEN
    UPDATE public.orders
    SET customer_user_id = current_user_id,
        customer_linked_at = pg_catalog.now()
    WHERE id = target_order.id;
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'claimed', true,
    'order_code', target_order.order_code
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_raifaora_guest_order(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_raifaora_guest_order(text) TO authenticated;

-- Return only the signed-in customer's own orders. Customer-visible tracking events
-- are embedded; private admin notes and wallet sender/transaction identifiers are omitted.
CREATE OR REPLACE FUNCTION public.get_raifaora_customer_order_history()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Customer sign-in is required' USING ERRCODE = '28000';
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'found', true,
    'orders',
    COALESCE(
      (
        SELECT pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'order_code', o.order_code,
            'created_at', o.created_at,
            'status', o.status,
            'payment_method', o.payment_method,
            'payment_status', o.payment_status,
            'shipping_provider', o.shipping_provider,
            'tracking_number', o.tracking_number,
            'customer_name', o.customer_name,
            'phone', o.phone,
            'district', o.district,
            'area', o.area,
            'address', o.address,
            'items', o.items,
            'subtotal', o.subtotal,
            'delivery_charge', o.delivery_charge,
            'total', o.total,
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
              ),
            'eta',
              (
                SELECT pg_catalog.jsonb_build_object(
                  'default_eta_start', eta.default_eta_start,
                  'default_eta_end', eta.default_eta_end,
                  'effective_eta_start', eta.effective_eta_start,
                  'effective_eta_end', eta.effective_eta_end
                )
                FROM public.order_tracking_eta_snapshots AS eta
                WHERE eta.order_id = o.id
              )
          )
          ORDER BY o.created_at DESC
        )
        FROM public.orders AS o
        WHERE o.customer_user_id = current_user_id
      ),
      '[]'::jsonb
    )
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.get_raifaora_customer_order_history() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_raifaora_customer_order_history() TO authenticated;

COMMIT;
