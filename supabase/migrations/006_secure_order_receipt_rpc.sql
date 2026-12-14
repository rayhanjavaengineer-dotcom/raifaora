-- RAIFAORA secure order submission and authoritative receipt
-- Orders are created through a SECURITY DEFINER RPC so the storefront receives
-- the database-calculated totals without exposing customer orders through SELECT.

alter table public.orders
  alter column order_code
  set default ('RAI-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)));

create or replace function public.submit_raifaora_order(p_order jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  created_order public.orders%rowtype;
  normalized_phone text;
begin
  if jsonb_typeof(p_order) is distinct from 'object' then
    raise exception 'Invalid order payload';
  end if;

  if length(trim(coalesce(p_order->>'customer_name', ''))) < 2 then
    raise exception 'Please provide your full name';
  end if;

  normalized_phone := regexp_replace(coalesce(p_order->>'phone', ''), '[[:space:]]', '', 'g');
  if normalized_phone !~ '^01[3-9][0-9]{8}$' then
    raise exception 'Please provide a valid Bangladesh mobile number';
  end if;

  if length(trim(coalesce(p_order->>'district', ''))) < 2
     or length(trim(coalesce(p_order->>'area', ''))) < 2
     or length(trim(coalesce(p_order->>'address', ''))) < 5 then
    raise exception 'Please complete your delivery address';
  end if;

  if jsonb_typeof(p_order->'items') is distinct from 'array'
     or jsonb_array_length(p_order->'items') = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  insert into public.orders (
    customer_name, phone, district, area, address, note,
    payment_method, payment_sender, payment_transaction_id, items
  ) values (
    trim(p_order->>'customer_name'),
    normalized_phone,
    trim(p_order->>'district'),
    trim(p_order->>'area'),
    trim(p_order->>'address'),
    nullif(trim(coalesce(p_order->>'note', '')), ''),
    p_order->>'payment_method',
    nullif(regexp_replace(coalesce(p_order->>'payment_sender', ''), '[[:space:]]', '', 'g'), ''),
    nullif(trim(coalesce(p_order->>'payment_transaction_id', '')), ''),
    p_order->'items'
  )
  returning * into created_order;

  return jsonb_build_object(
    'order_code', created_order.order_code,
    'items', created_order.items,
    'subtotal', created_order.subtotal,
    'delivery_charge', created_order.delivery_charge,
    'total', created_order.total,
    'status', created_order.status,
    'payment_method', created_order.payment_method,
    'payment_sender', created_order.payment_sender,
    'payment_transaction_id', created_order.payment_transaction_id
  );
end;
$$;

revoke all on function public.submit_raifaora_order(jsonb) from public;
grant execute on function public.submit_raifaora_order(jsonb) to anon, authenticated;

-- Prevent bypassing the receipt RPC through direct browser inserts.
revoke insert on public.orders from anon, authenticated;
