-- RAIFAORA customer reviews and verified social proof
-- Apply after migrations 001-003. Public users can read published reviews and
-- aggregate rankings, but can submit a review only for a delivered/completed order.
create extension if not exists pgcrypto;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending','confirmed','processing','shipped','delivered','completed','cancelled'));

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  reviewer_name text not null,
  rating smallint not null check (rating between 1 and 5),
  review_text text not null check (char_length(trim(review_text)) between 5 and 1200),
  published boolean not null default true,
  created_at timestamptz not null default now(),
  unique(order_id, product_id)
);

alter table public.product_reviews enable row level security;
drop policy if exists "Public can read published product reviews" on public.product_reviews;
create policy "Public can read published product reviews" on public.product_reviews
for select to anon, authenticated using (published = true);

revoke insert, update, delete on public.product_reviews from anon, authenticated;
grant select on public.product_reviews to anon, authenticated;

create or replace function public.submit_raifaora_product_review(
  p_order_code text,
  p_phone text,
  p_product_id text,
  p_rating integer,
  p_review_text text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  matched_order public.orders%rowtype;
  inserted_review public.product_reviews%rowtype;
begin
  if p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5';
  end if;
  if length(trim(coalesce(p_review_text,''))) < 5 or length(trim(p_review_text)) > 1200 then
    raise exception 'Review must be between 5 and 1200 characters';
  end if;

  select * into matched_order
  from public.orders
  where order_code = trim(p_order_code)
    and regexp_replace(phone, '[[:space:]]', '', 'g') = regexp_replace(trim(p_phone), '[[:space:]]', '', 'g')
    and status in ('delivered','completed')
  limit 1;

  if not found then
    raise exception 'No delivered order matched those details';
  end if;

  if not exists (
    select 1 from jsonb_array_elements(matched_order.items) item
    where item->>'product_id' = p_product_id
  ) then
    raise exception 'This product is not part of the matched order';
  end if;

  insert into public.product_reviews(product_id, order_id, reviewer_name, rating, review_text)
  values (
    p_product_id,
    matched_order.id,
    case when length(trim(matched_order.customer_name)) > 1
      then left(trim(matched_order.customer_name),1) || '•••'
      else 'Verified customer' end,
    p_rating,
    trim(p_review_text)
  )
  returning * into inserted_review;

  return jsonb_build_object('id', inserted_review.id, 'rating', inserted_review.rating);
exception
  when unique_violation then
    raise exception 'A review for this product has already been submitted for that order';
end;
$$;

revoke all on function public.submit_raifaora_product_review(text,text,text,integer,text) from public;
grant execute on function public.submit_raifaora_product_review(text,text,text,integer,text) to anon, authenticated;

create or replace view public.product_review_summary as
select product_id, round(avg(rating)::numeric, 1) as average_rating,
       count(*)::integer as review_count
from public.product_reviews
where published = true
group by product_id;

create or replace view public.product_sales_summary as
select item->>'product_id' as product_id,
       sum((item->>'quantity')::integer)::integer as units_sold,
       count(distinct o.id)::integer as completed_orders
from public.orders o
cross join lateral jsonb_array_elements(o.items) item
where o.status in ('delivered','completed')
group by item->>'product_id';

grant select on public.product_review_summary, public.product_sales_summary to anon, authenticated;
