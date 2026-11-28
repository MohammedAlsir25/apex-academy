-- Migration 0001 (UP): Core Apex Academy tables, triggers, RLS, and verification RPC
create extension if not exists "pgcrypto";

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

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 2 and 80),
  current_module_index integer not null default 0 check (current_module_index >= 0 and current_module_index <= 100),
  enrolled_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.milestone_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 2 and 80),
  module_id text not null check (char_length(module_id) between 2 and 80),
  artifact_payload jsonb not null default '{}'::jsonb,
  completed boolean not null default false,
  completed_at timestamptz,
  unique (user_id, course_id, module_id)
);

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

alter table public.profiles enable row level security;
alter table public.enrollments enable row level security;
alter table public.milestone_progress enable row level security;
alter table public.capstone_certificates enable row level security;
alter table public.email_notifications_log enable row level security;
