-- RAIFAORA payment methods expansion (safe, additive migration)
-- Keeps existing COD, bKash and Nagad orders valid while enabling Rocket and upay.
alter table public.orders
  drop constraint if exists orders_payment_method_check;

alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('cod','bkash','nagad','rocket','upay'));
