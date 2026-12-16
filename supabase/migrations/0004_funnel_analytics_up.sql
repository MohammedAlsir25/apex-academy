-- Migration 0004 (UP): Privacy-light first-party funnel analytics.
-- Paste into the Supabase SQL Editor once (idempotent). Until this runs,
-- POST /api/events and the server-side recorders silently no-op.
-- No PII: no email/name/user id/IP/user-agent columns. session_id is a
-- random per-browser id; dedupe_key holds one-way hashes for
-- server-recorded events. See docs/funnel-analytics.md.

create table if not exists public.funnel_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in (
    'page_visit',
    'lesson1_start',
    'lesson1_complete',
    'account_created',
    'trial_start',
    'pricing_view',
    'checkout_start',
    'payment_success'
  )),
  session_id uuid,
  route text check (route is null or char_length(route) <= 120),
  course_id text check (course_id is null or char_length(course_id) between 2 and 80),
  plan text check (plan is null or plan in (
    'pro_monthly',
    'pro_annual',
    'single_course',
    'track_bundle',
    'certificate_offer',
    'team_5_seats',
    'employer_verify'
  )),
  currency text check (currency is null or currency in ('AED', 'USD')),
  dedupe_key text unique check (dedupe_key is null or char_length(dedupe_key) <= 120),
  created_at timestamptz not null default now()
);

-- Server-only table: RLS on with no browser policies (service role only),
-- same pattern as rate_limit_buckets / webhook_events.
alter table public.funnel_events enable row level security;

create index if not exists idx_funnel_events_created
  on public.funnel_events (created_at desc);
create index if not exists idx_funnel_events_name_created
  on public.funnel_events (event_name, created_at desc);
create index if not exists idx_funnel_events_session
  on public.funnel_events (session_id, created_at)
  where session_id is not null;

insert into public.schema_migrations (version, description)
values (
  '0004',
  'First-party funnel analytics events (page_visit, lesson1, account, trial, pricing, checkout, payment) with no PII'
)
on conflict (version) do nothing;
