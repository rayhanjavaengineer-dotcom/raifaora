-- RAIFAORA order lifecycle guard.
-- Apply to the STAGING Supabase project only. Existing orders and their current statuses are preserved.
-- Admin status changes must follow the same lifecycle presented in the Admin Control Center.

CREATE OR REPLACE FUNCTION public.enforce_raifaora_order_status_transition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  transition_allowed boolean := false;
BEGIN
  IF new.status IS NOT DISTINCT FROM old.status THEN
    RETURN new;
  END IF;

  transition_allowed := CASE old.status
    WHEN 'pending' THEN new.status IN ('confirmed', 'cancelled')
    WHEN 'confirmed' THEN new.status IN ('processing', 'cancelled')
    WHEN 'processing' THEN new.status IN ('shipped', 'cancelled')
    WHEN 'shipped' THEN new.status IN ('delivered', 'returned')
    WHEN 'delivered' THEN new.status = 'returned'
    WHEN 'returned' THEN new.status = 'refunded'
    ELSE false
  END;

  IF NOT transition_allowed THEN
    RAISE EXCEPTION 'Invalid RAIFAORA order status transition: % -> %', old.status, new.status
      USING ERRCODE = 'check_violation';
  END IF;

  IF new.status = 'shipped'
     AND (
       pg_catalog.length(pg_catalog.btrim(COALESCE(new.shipping_provider, ''))) = 0
       OR pg_catalog.length(pg_catalog.btrim(COALESCE(new.tracking_number, ''))) = 0
     ) THEN
    RAISE EXCEPTION 'Courier provider and tracking number are required before shipping'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN new;
END;
$function$;

DROP TRIGGER IF EXISTS orders_enforce_status_transition ON public.orders;
CREATE TRIGGER orders_enforce_status_transition
BEFORE UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.enforce_raifaora_order_status_transition();
