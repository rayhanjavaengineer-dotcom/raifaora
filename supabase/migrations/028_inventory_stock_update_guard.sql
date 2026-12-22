-- RAIFAORA: protect stock changes at the database boundary.
-- Existing product edits may update product metadata, but stock changes must
-- originate from the audited admin adjustment RPC or the trusted order trigger.
-- Product INSERT remains unchanged so new products can receive initial stock.

BEGIN;

CREATE OR REPLACE FUNCTION public.guard_raifaora_product_stock_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  event_type text;
  linked_order_id text;
  adjustment_reason text;
BEGIN
  IF NEW.stock IS NOT DISTINCT FROM OLD.stock THEN
    RETURN NEW;
  END IF;

  IF NEW.stock IS NULL OR NEW.stock < 0 THEN
    RAISE EXCEPTION 'Product stock cannot be negative';
  END IF;

  event_type := NULLIF(
    pg_catalog.current_setting('raifaora.inventory_event_type', true),
    ''
  );

  IF event_type = 'order_deduction' THEN
    linked_order_id := NULLIF(
      pg_catalog.current_setting('raifaora.inventory_order_id', true),
      ''
    );

    IF linked_order_id IS NULL OR NEW.stock >= OLD.stock THEN
      RAISE EXCEPTION 'Stock can only be reduced by a valid order deduction';
    END IF;

    RETURN NEW;
  END IF;

  IF event_type = 'admin_adjustment' THEN
    adjustment_reason := pg_catalog.btrim(COALESCE(
      pg_catalog.current_setting('raifaora.inventory_adjustment_reason', true),
      ''
    ));

    IF NOT public.is_raifaora_admin() THEN
      RAISE EXCEPTION 'Admin access required for manual stock adjustment';
    END IF;

    IF adjustment_reason = '' OR pg_catalog.char_length(adjustment_reason) > 240 THEN
      RAISE EXCEPTION 'A valid reason is required for manual stock adjustment';
    END IF;

    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Direct stock updates are disabled; use Inventory Stock Adjustment';
END;
$function$;

REVOKE ALL ON FUNCTION public.guard_raifaora_product_stock_update()
  FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS products_inventory_stock_guard ON public.products;
CREATE TRIGGER products_inventory_stock_guard
BEFORE UPDATE OF stock ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.guard_raifaora_product_stock_update();

COMMENT ON FUNCTION public.guard_raifaora_product_stock_update() IS
  'Blocks direct stock updates. Allows only authenticated admin RPC adjustments with a reason and order-trigger deductions.';

COMMIT;
