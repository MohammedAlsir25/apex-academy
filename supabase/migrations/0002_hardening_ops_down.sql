-- Migration 0002 (DOWN): Safely revert operational hardening tables and concurrency columns
drop index if exists public.idx_backup_snapshots_created;
drop table if exists public.backup_snapshots cascade;

drop index if exists public.idx_webhook_events_received;
drop table if exists public.webhook_events cascade;

drop index if exists public.idx_jobs_due;
drop table if exists public.background_jobs cascade;

drop table if exists public.spend_alerts cascade;
drop table if exists public.spend_alert_rules cascade;
drop table if exists public.spend_usage_counters cascade;

drop index if exists public.idx_error_logs_created;
drop table if exists public.system_error_logs cascade;

drop index if exists public.idx_rate_limit_reset;
drop table if exists public.rate_limit_buckets cascade;

drop table if exists public.admin_credentials cascade;

drop index if exists public.idx_email_logs_user_created;
drop index if exists public.idx_email_logs_created;
drop index if exists public.idx_certificates_user_issued;
drop index if exists public.idx_milestones_user_course;
drop index if exists public.idx_enrollments_user_updated;

alter table public.milestone_progress
  drop column if exists updated_at,
  drop column if exists version;

alter table public.enrollments
  drop column if exists updated_at,
  drop column if exists version;

delete from public.schema_migrations where version = '0002';
