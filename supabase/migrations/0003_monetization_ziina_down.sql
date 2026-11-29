-- Migration 0003 (DOWN): Safely revert monetization, payment orders, and entitlements tables

drop table if exists public.b2b_team_leads cascade;

drop index if exists public.idx_user_entitlements_user_active;
drop table if exists public.user_entitlements cascade;

drop index if exists public.idx_payment_orders_user_created;
drop table if exists public.payment_orders cascade;

delete from public.schema_migrations where version = '0003';
