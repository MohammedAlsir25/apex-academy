-- Migration 0005 (DOWN): remove APEX-31 save-progress prompt events.
delete from public.funnel_events
where event_name in ('save_prompt_shown', 'save_prompt_clicked', 'save_prompt_dismissed');

alter table public.funnel_events
  drop constraint if exists funnel_events_event_name_check;

alter table public.funnel_events
  add constraint funnel_events_event_name_check check (event_name in (
    'page_visit',
    'lesson1_start',
    'lesson1_complete',
    'account_created',
    'trial_start',
    'pricing_view',
    'checkout_start',
    'payment_success'
  ));

delete from public.schema_migrations where version = '0005';
