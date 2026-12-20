-- RAIFAORA Hybrid Tracking: admin-only event history read RPC.
-- Additive migration: does not alter orders, lifecycle triggers, event rows, or customer RPCs.

BEGIN;

CREATE OR REPLACE FUNCTION public.admin_get_raifaora_tracking_events(
  p_order_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  order_id uuid,
  order_code text,
  stage text,
  event_at timestamptz,
  location_label text,
  customer_note text,
  customer_visible boolean,
  source text,
  actor_user_id uuid,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT public.is_raifaora_admin() THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    e.id,
    e.order_id,
    o.order_code,
    e.stage,
    e.event_at,
    e.location_label,
    e.customer_note,
    e.customer_visible,
    e.source,
    e.actor_user_id,
    e.created_at
  FROM public.order_tracking_events AS e
  INNER JOIN public.orders AS o ON o.id = e.order_id
  WHERE p_order_id IS NULL OR e.order_id = p_order_id
  ORDER BY e.event_at DESC, e.created_at DESC
  LIMIT CASE WHEN p_order_id IS NULL THEN 500 ELSE 100 END;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_get_raifaora_tracking_events(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_raifaora_tracking_events(uuid)
  TO authenticated;

COMMIT;
