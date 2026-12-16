-- Migration 0004 (DOWN): Remove first-party funnel analytics events.
drop index if exists public.idx_funnel_events_session;
drop index if exists public.idx_funnel_events_name_created;
drop index if exists public.idx_funnel_events_created;
drop table if exists public.funnel_events cascade;

delete from public.schema_migrations where version = '0004';
