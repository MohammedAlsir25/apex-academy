-- Migration 0003 (UP): Monetization, Ziina Payment Orders, Entitlements, and B2B Team Leads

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
