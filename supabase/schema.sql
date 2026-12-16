-- Apex Academy Hardened Supabase PostgreSQL Master Schema (v0002)
-- Paste into Supabase SQL Editor for clean first-time provisioning or upgrades.
-- Includes:
--   • Core profiles, enrollments, milestone_progress (with optimistic version locking), certificates
--   • Composite indexes preventing N+1 and full-table scan degradation
--   • Server-verified certificate integrity (no direct client certificate score tampering)
--   • Operational tables: schema_migrations, admin_credentials, rate_limit_buckets, system_error_logs,
--     spend_usage_counters, spend_alert_rules, spend_alerts, background_jobs, webhook_events, backup_snapshots

create extension if not exists "pgcrypto";

create table if not exists public.schema_migrations (
  version text primary key,
  description text not null,
  applied_at timestamptz not null default now()
);

insert into public.schema_migrations (version, description)
values
  ('0001', 'Core profiles, enrollments, milestone progress, certificates, and email logs'),
  ('0002', 'Optimistic locking, composite indexes, rate limits, error tracking, spend alerts, background jobs, webhooks, and backup snapshots')
on conflict (version) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Learner' check (char_length(full_name) between 1 and 120),
  headline text not null default 'Capstone Builder' check (char_length(headline) between 1 and 160),
  role text not null default 'learner' check (role in ('learner', 'admin')),
  notification_preferences jsonb not null default '{"welcome": true, "completion": true, "weeklyStreak": true}'::jsonb,
  study_streak integer not null default 1 check (study_streak >= 0 and study_streak <= 36500),
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists role text not null default 'learner'
  check (role in ('learner', 'admin'));

alter table public.profiles
  add column if not exists notification_preferences jsonb not null default '{"welcome": true, "completion": true, "weeklyStreak": true}'::jsonb;

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 2 and 80),
  current_module_index integer not null default 0 check (current_module_index >= 0 and current_module_index <= 100),
  version integer not null default 1 check (version >= 1),
  enrolled_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

alter table public.enrollments
  add column if not exists version integer not null default 1 check (version >= 1),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.milestone_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 2 and 80),
  module_id text not null check (char_length(module_id) between 2 and 80),
  artifact_payload jsonb not null default '{}'::jsonb,
  completed boolean not null default false,
  completed_at timestamptz,
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id, module_id)
);

alter table public.milestone_progress
  add column if not exists version integer not null default 1 check (version >= 1),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.capstone_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 2 and 80),
  course_title text check (course_title is null or char_length(course_title) <= 180),
  track text check (track is null or char_length(track) <= 120),
  verification_code text not null unique check (verification_code ~ '^[A-Za-z0-9-]{6,64}$'),
  learner_name text not null check (char_length(learner_name) between 1 and 120),
  capstone_title text not null check (char_length(capstone_title) between 1 and 200),
  capstone_summary text not null check (char_length(capstone_summary) between 1 and 2000),
  artifact_url text check (artifact_url is null or artifact_url = '' or artifact_url ~* '^https?://'),
  rubric_score integer not null check (rubric_score between 0 and 100),
  rubric_breakdown jsonb not null default '[]'::jsonb,
  skills_verified jsonb not null default '[]'::jsonb,
  instructor_name text,
  instructor_role text,
  instructor_org text,
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- Enable Row-Level Security on all user tables
alter table public.profiles enable row level security;
alter table public.enrollments enable row level security;
alter table public.milestone_progress enable row level security;
alter table public.capstone_certificates enable row level security;

drop policy if exists "Users manage own profile" on public.profiles;
drop policy if exists "Users manage own enrollments" on public.enrollments;
drop policy if exists "Users manage own milestones" on public.milestone_progress;
drop policy if exists "Users manage own certificates" on public.capstone_certificates;

drop policy if exists "Profiles select own" on public.profiles;
drop policy if exists "Profiles insert own" on public.profiles;
drop policy if exists "Profiles update own" on public.profiles;

create policy "Profiles select own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Profiles insert own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id and role = 'learner');
create policy "Profiles update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "Enrollments select own" on public.enrollments;
drop policy if exists "Enrollments insert own" on public.enrollments;
drop policy if exists "Enrollments update own" on public.enrollments;
drop policy if exists "Enrollments delete own" on public.enrollments;

create policy "Enrollments select own" on public.enrollments
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Enrollments insert own" on public.enrollments
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Enrollments update own" on public.enrollments
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Enrollments delete own" on public.enrollments
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Milestones select own" on public.milestone_progress;
drop policy if exists "Milestones insert own" on public.milestone_progress;
drop policy if exists "Milestones update own" on public.milestone_progress;

create policy "Milestones select own" on public.milestone_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Milestones insert own" on public.milestone_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Milestones update own" on public.milestone_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Certificates select own" on public.capstone_certificates;
drop policy if exists "Certificates insert own" on public.capstone_certificates;

-- Certificates are minted server-side after verifying rubric & lesson completion
create policy "Certificates select own" on public.capstone_certificates
  for select to authenticated using ((select auth.uid()) = user_id);

-- Auto-create learner profile row on Google, GitHub, or Email signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  resolved_name text;
begin
  resolved_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'user_name'), ''),
    split_part(coalesce(new.email, 'Learner'), '@', 1),
    'Learner'
  );

  insert into public.profiles (id, full_name, headline)
  values (new.id, left(resolved_name, 120), 'Capstone Builder')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Scoped zero-PII public certificate verification RPC
create or replace function public.verify_certificate_by_code(p_code text)
returns table (
  course_id text,
  course_title text,
  track text,
  verification_code text,
  learner_name text,
  capstone_title text,
  capstone_summary text,
  artifact_url text,
  rubric_score integer,
  skills_verified jsonb,
  instructor_name text,
  instructor_role text,
  instructor_org text,
  issued_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    c.course_id,
    c.course_title,
    c.track,
    c.verification_code,
    c.learner_name,
    c.capstone_title,
    c.capstone_summary,
    c.artifact_url,
    c.rubric_score,
    c.skills_verified,
    c.instructor_name,
    c.instructor_role,
    c.instructor_org,
    c.issued_at
  from public.capstone_certificates c
  where upper(c.verification_code) = upper(trim(p_code))
  limit 1;
$$;

revoke all on function public.verify_certificate_by_code(text) from public;
grant execute on function public.verify_certificate_by_code(text) to anon, authenticated;

-- Transactional email delivery log & idempotency registry
create table if not exists public.email_notifications_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('welcome', 'course_completion', 'weekly_streak')),
  course_id text,
  recipient_masked text not null check (char_length(recipient_masked) <= 180),
  provider text not null check (provider in ('resend', 'postmark', 'preview')),
  status text not null check (status in ('processing', 'sent', 'simulated', 'skipped', 'failed', 'bounced')),
  subject text not null check (char_length(subject) <= 240),
  external_message_id text,
  error_detail text,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

alter table public.email_notifications_log
  drop constraint if exists email_notifications_log_status_check;
alter table public.email_notifications_log
  add constraint email_notifications_log_status_check
  check (status in ('processing', 'sent', 'simulated', 'skipped', 'failed', 'bounced'));

alter table public.email_notifications_log enable row level security;

drop policy if exists "Email log select own or admin" on public.email_notifications_log;
drop policy if exists "Email log insert own" on public.email_notifications_log;

create policy "Email log select own or admin" on public.email_notifications_log
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- Composite indexes
create index if not exists idx_enrollments_user_updated on public.enrollments (user_id, updated_at desc);
create index if not exists idx_milestones_user_course on public.milestone_progress (user_id, course_id);
create index if not exists idx_certificates_user_issued on public.capstone_certificates (user_id, issued_at desc);
create index if not exists idx_email_logs_created on public.email_notifications_log (created_at desc);
create index if not exists idx_email_logs_user_created on public.email_notifications_log (user_id, created_at desc);

-- Server-only operational tables (service role access only; RLS enabled with no browser policies)
create table if not exists public.admin_credentials (
  id text primary key default 'primary',
  email text not null,
  salt text not null,
  password_hash text not null,
  claimed_at timestamptz not null default now()
);
alter table public.admin_credentials enable row level security;

create table if not exists public.rate_limit_buckets (
  bucket_key text primary key,
  count integer not null default 1,
  window_reset_at timestamptz not null
);
alter table public.rate_limit_buckets enable row level security;
create index if not exists idx_rate_limit_reset on public.rate_limit_buckets (window_reset_at);

create table if not exists public.system_error_logs (
  id uuid primary key default gen_random_uuid(),
  request_id text not null unique,
  route text not null,
  severity text not null check (severity in ('warn', 'error', 'critical')),
  error_message text not null,
  actor_hint text,
  context jsonb not null default '{}'::jsonb,
  resolved boolean not null default false,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.system_error_logs enable row level security;
create index if not exists idx_error_logs_created on public.system_error_logs (resolved, created_at desc);

create table if not exists public.spend_usage_counters (
  usage_date date not null default current_date,
  metric text not null check (metric in ('email_sends', 'api_writes', 'webhook_events')),
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (usage_date, metric)
);
alter table public.spend_usage_counters enable row level security;

create table if not exists public.spend_alert_rules (
  id text primary key default 'default',
  daily_email_cap integer not null default 500 check (daily_email_cap >= 1),
  daily_api_cap integer not null default 5000 check (daily_api_cap >= 10),
  warning_threshold_pct integer not null default 80 check (warning_threshold_pct between 10 and 99),
  halt_emails_on_cap boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.spend_alert_rules enable row level security;

insert into public.spend_alert_rules (id, daily_email_cap, daily_api_cap, warning_threshold_pct, halt_emails_on_cap)
values ('default', 500, 5000, 80, true)
on conflict (id) do nothing;

create table if not exists public.spend_alerts (
  id uuid primary key default gen_random_uuid(),
  usage_date date not null default current_date,
  metric text not null,
  level text not null check (level in ('warning', 'exceeded')),
  observed_count integer not null,
  threshold_count integer not null,
  message text not null,
  acknowledged boolean not null default false,
  created_at timestamptz not null default now(),
  unique (usage_date, metric, level)
);
alter table public.spend_alerts enable row level security;

create table if not exists public.background_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null check (job_type in ('send_transactional_email', 'weekly_streak_digest', 'backup_snapshot')),
  idempotency_key text unique,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'processing', 'completed', 'retrying', 'dead_letter')),
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 3 check (max_attempts >= 1),
  next_run_at timestamptz not null default now(),
  last_error text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.background_jobs enable row level security;
create index if not exists idx_jobs_due on public.background_jobs (status, next_run_at);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null unique,
  event_type text not null,
  signature_valid boolean not null default false,
  status text not null check (status in ('processed', 'ignored', 'rejected')),
  payload_summary jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now()
);
alter table public.webhook_events enable row level security;
create index if not exists idx_webhook_events_received on public.webhook_events (received_at desc);

create table if not exists public.backup_snapshots (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(label) between 1 and 160),
  schema_version text not null default '0002',
  created_by text not null,
  row_counts jsonb not null default '{}'::jsonb,
  snapshot_payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.backup_snapshots enable row level security;
create index if not exists idx_backup_snapshots_created on public.backup_snapshots (created_at desc);

-- Monetization, Ziina Payment Orders, Entitlements, and B2B Team Leads (0003)
insert into public.schema_migrations (version, description)
values (
  '0003',
  'Ziina payment orders, user entitlements (Pro, single course, track bundle, paid certificate offer, team/employer), and B2B inquiries'
)
on conflict (version) do nothing;

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ziina_payment_intent_id text unique,
  sku_id text not null check (sku_id in (
    'pro_monthly',
    'pro_annual',
    'single_course',
    'track_bundle',
    'certificate_offer',
    'team_5_seats',
    'employer_verify'
  )),
  course_id text,
  track_id text,
  currency_code text not null default 'AED' check (currency_code in ('AED', 'USD')),
  amount_subunits integer not null check (amount_subunits > 0),
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'canceled')),
  checkout_url text,
  test_mode boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.payment_orders enable row level security;

drop policy if exists "Payment orders select own" on public.payment_orders;
create policy "Payment orders select own" on public.payment_orders
  for select to authenticated using ((select auth.uid()) = user_id);

create index if not exists idx_payment_orders_user_created on public.payment_orders (user_id, created_at desc);

create table if not exists public.user_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  grant_type text not null check (grant_type in (
    'pro_subscription',
    'course_unlock',
    'bundle_unlock',
    'certificate_offer',
    'team_seat',
    'employer_verify'
  )),
  course_id text,
  track_id text,
  source_order_id uuid references public.payment_orders(id) on delete set null,
  active boolean not null default true,
  expires_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.user_entitlements enable row level security;

drop policy if exists "User entitlements select own" on public.user_entitlements;
create policy "User entitlements select own" on public.user_entitlements
  for select to authenticated using ((select auth.uid()) = user_id);

create index if not exists idx_user_entitlements_user_active on public.user_entitlements (user_id, active);

create table if not exists public.b2b_team_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  company_name text not null check (char_length(company_name) between 2 and 140),
  contact_email text not null check (char_length(contact_email) between 5 and 180),
  plan_interest text not null check (plan_interest in ('team_seats', 'employer_verification', 'enterprise_bundle')),
  team_size integer not null default 5 check (team_size between 1 and 50000),
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.b2b_team_leads enable row level security;

-- First-party funnel analytics (0004): privacy-light, no PII columns.
-- session_id is a random per-browser id; dedupe_key holds one-way hashes
-- for server-recorded events. RLS on, no browser policies (service role
-- only). See docs/funnel-analytics.md.
insert into public.schema_migrations (version, description)
values (
  '0004',
  'First-party funnel analytics events (page_visit, lesson1, account, trial, pricing, checkout, payment) with no PII'
)
on conflict (version) do nothing;

create table if not exists public.funnel_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in (
    'page_visit',
    'lesson1_start',
    'lesson1_complete',
    'save_prompt_shown',
    'save_prompt_clicked',
    'save_prompt_dismissed',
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

alter table public.funnel_events enable row level security;

create index if not exists idx_funnel_events_created
  on public.funnel_events (created_at desc);
create index if not exists idx_funnel_events_name_created
  on public.funnel_events (event_name, created_at desc);
create index if not exists idx_funnel_events_session
  on public.funnel_events (session_id, created_at)
  where session_id is not null;
