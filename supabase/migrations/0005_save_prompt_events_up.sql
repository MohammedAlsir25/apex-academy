-- Migration 0005 (UP): APEX-31 save-progress prompt funnel events.
-- Paste into the Supabase SQL Editor once (idempotent). Until this runs,
-- save_prompt_* events silently no-op at insert; other events unaffected.
-- No PII: course id + anonymous session id only, same as migration 0004.

alter table public.funnel_events
  drop constraint if exists funnel_events_event_name_check;

alter table public.funnel_events
  add constraint funnel_events_event_name_check check (event_name in (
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
  ));

insert into public.schema_migrations (version, description)
values (
  '0005',
  'APEX-31 save-progress prompt events (shown/clicked/dismissed) with no PII'
)
on conflict (version) do nothing;
