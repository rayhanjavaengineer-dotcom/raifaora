-- RAIFAORA initial commerce schema
-- Run in Supabase SQL Editor. Public visitors can submit pending orders only.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price integer not null check (price >= 0),
  old_price integer,
  image text,
  description text,
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique default ('RAI-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  customer_name text not null,
  phone text not null,
  district text not null,
  area text not null,
  address text not null,
  note text,
  payment_method text not null check (payment_method in ('cod','bkash','nagad')),
  payment_sender text,
  payment_transaction_id text,
  items jsonb not null,
  subtotal integer not null default 0,
  delivery_charge integer not null default 80,
  total integer not null default 0,
  status text not null default 'pending' check (status = 'pending'),
  created_at timestamptz not null default now()
);

-- Never trust prices or totals supplied by a browser. Rebuild order lines from
-- the current catalogue and reserve stock atomically before accepting an order.
create or replace function public.prepare_raifaora_order()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  line jsonb;
  p public.products%rowtype;
  qty integer;
  calculated integer := 0;
  normalized jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;
  for line in select value from jsonb_array_elements(new.items)
  loop
    select * into p from public.products where id = line->>'product_id' and active = true for update;
    if not found then raise exception 'A selected product is unavailable'; end if;
    qty := greatest(0, coalesce((line->>'quantity')::integer,0));
    if qty < 1 or qty > p.stock then raise exception 'Insufficient stock for %', p.name; end if;
    calculated := calculated + (p.price * qty);
    normalized := normalized || jsonb_build_array(jsonb_build_object(
      'product_id',p.id,'name',p.name,'unit_price',p.price,'quantity',qty
    ));
    update public.products set stock = stock - qty where id = p.id;
  end loop;
  new.items := normalized;
  new.subtotal := calculated;
  new.delivery_charge := 80;
  new.total := calculated + 80;
  new.status := 'pending';
  return new;
end;
$$;

drop trigger if exists raifaora_order_prepare on public.orders;
create trigger raifaora_order_prepare before insert on public.orders
for each row execute function public.prepare_raifaora_order();

alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products
for select to anon, authenticated using (active = true);

drop policy if exists "Public can submit pending orders" on public.orders;
create policy "Public can submit pending orders" on public.orders
for insert to anon, authenticated with check (status = 'pending');

-- No public SELECT/UPDATE/DELETE policy on orders: customer data stays private.
-- Admin dashboard policies and authenticated order tracking will be added with
-- Supabase Auth + server-verified phone/order ownership.
insert into public.products (id,name,category,price,old_price,image,description,stock,active) values
('RAI-001','Minimal Ceramic Table Set','Home & Living',1890,2290,'photo-1603199506016-b9a594b593c0','A timeless ceramic table set designed for everyday dining.',12,true),
('RAI-002','Modern Kitchen Organizer','Kitchen Essentials',790,990,'photo-1556911220-bff31c812dba','Keep kitchen essentials neatly arranged.',18,true),
('RAI-003','Everyday Carry Tote','Everyday Lifestyle',650,null,'photo-1590874103328-eac38a683ce7','A versatile everyday tote.',20,true),
('RAI-004','Soft Touch Home Lamp','Home & Living',1450,1690,'photo-1507473885765-e6ed057f782c','A warm, soft-glow lamp.',9,true),
('RAI-005','Calm Living Cushion','Home & Living',890,null,'photo-1584100936595-c0654b55a2e2','A soft decorative accent.',14,true),
('RAI-006','Kitchen Storage Jar Set','Kitchen Essentials',1190,1390,'photo-1600210492486-724fe5c67fb0','A practical storage solution.',10,true),
('RAI-007','Daily Essentials Pouch','Everyday Lifestyle',490,null,'photo-1600210492486-724fe5c67fb0','A compact everyday pouch.',25,true),
('RAI-008','Modern Serving Tray','Kitchen Essentials',990,1190,'photo-1610701596007-11502861dcfa','A minimal serving tray.',8,true)
on conflict (id) do nothing;
