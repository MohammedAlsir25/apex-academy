-- Migration 0002 (UP): Optimistic locking, composite indexes, ops telemetry, background jobs, spend alerts, webhooks & backups

-- 1. Schema migration ledger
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

-- 2. Optimistic concurrency columns on enrollments & milestone_progress
alter table public.enrollments
  add column if not exists version integer not null default 1 check (version >= 1),
  add column if not exists updated_at timestamptz not null default now();

alter table public.milestone_progress
  add column if not exists version integer not null default 1 check (version >= 1),
  add column if not exists updated_at timestamptz not null default now();

-- Allow 'processing' and 'bounced' statuses on existing email_notifications_log
alter table public.email_notifications_log
  drop constraint if exists email_notifications_log_status_check;

alter table public.email_notifications_log
  add constraint email_notifications_log_status_check
  check (status in ('processing', 'sent', 'simulated', 'skipped', 'failed', 'bounced'));

-- 3. Composite performance indexes (prevents slow sequential scans & N+1 degradation)
create index if not exists idx_enrollments_user_updated on public.enrollments (user_id, updated_at desc);
create index if not exists idx_milestones_user_course on public.milestone_progress (user_id, course_id);
create index if not exists idx_certificates_user_issued on public.capstone_certificates (user_id, issued_at desc);
create index if not exists idx_email_logs_created on public.email_notifications_log (created_at desc);
create index if not exists idx_email_logs_user_created on public.email_notifications_log (user_id, created_at desc);

-- 4. Tighten RLS: block direct browser tampering on certificates & email logs (server APIs mint via verified progress)
drop policy if exists "Certificates insert own" on public.capstone_certificates;
drop policy if exists "Email log insert own" on public.email_notifications_log;

-- 5. Persistent first-run admin credentials (server-only access via service role)
create table if not exists public.admin_credentials (
  id text primary key default 'primary',
  email text not null,
  salt text not null,
  password_hash text not null,
  claimed_at timestamptz not null default now()
);
alter table public.admin_credentials enable row level security;

-- 6. Sliding-window rate limit buckets (server-only)
create table if not exists public.rate_limit_buckets (
  bucket_key text primary key,
  count integer not null default 1,
  window_reset_at timestamptz not null
);
alter table public.rate_limit_buckets enable row level security;
create index if not exists idx_rate_limit_reset on public.rate_limit_buckets (window_reset_at);

-- 7. Structured server error tracking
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

-- 8. Daily spend counters, alert rules & triggered spend alerts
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

-- 9. Asynchronous background job queue with retry & dead-letter support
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

-- 10. Verified inbound webhook event log (replay protection & audit)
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

-- 11. Point-in-time JSON backup snapshots for Admin export & rollback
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
