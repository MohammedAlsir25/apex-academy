# Funnel analytics — first-party, privacy-light (baseline month)

Founder-approved 2026-12-16. Purpose: baseline funnel counts for the first
month so Marketing/Finance KPIs stop being guesses. No third-party analytics
provider, no cookies, no ad trackers.

## What is collected (and what is not)

Each row in `public.funnel_events` holds only:

| column | meaning |
| --- | --- |
| `event_name` | one of the 8 allowlisted events below |
| `session_id` | random UUID generated in the browser, kept in `localStorage` (`apex_anon_session_v1`). Not derived from identity — but it is a per-browser identifier, so events are pseudonymous, not strictly anonymous. Server-recorded events may have it null. |
| `route` | site path only (query string stripped), e.g. `/pricing` |
| `course_id` / `plan` / `currency` | when relevant, validated against the catalog / pricing SKUs / AED-USD |
| `dedupe_key` | unique when set; for server events it is a one-way SHA-256 hash of the internal user/order id — never the id itself |
| `created_at` | server timestamp (UTC) |

Never collected: name, email, user id, IP address, user-agent, referrer,
answer/lesson content, or anything typed into a form. The 20 Answers
exercise content still never leaves the browser; only the page visit is
counted, and the page copy says so.

## Events and where they fire

| event | fired from | dedupe |
| --- | --- | --- |
| `page_visit` | Browser (`components/AnalyticsTracker.tsx`, mounted in `app/layout.tsx`) on key routes: `/`, `/courses`, `/courses/[slug]`, `/courses/[slug]/lesson/1`, `/pricing`, `/verify`, `/20-answers`, `/signup`, `/signin` | once per route per tab session |
| `pricing_view` | Browser, on `/pricing` (in addition to its `page_visit`) | once per tab session |
| `lesson1_start` | Browser, on the free Lesson 1 route | once per course per tab session |
| `lesson1_complete` | Browser: tracker observes a newly-completed module in the local progress records the player already writes while on the Lesson 1 page (no player/layout hooks) | once per course per tab session; pre-existing completions do not refire |
| `account_created` | Email signup with immediate session: browser. Email-confirmation + OAuth: server in `/auth/callback` (only if the auth user was created <15 min ago). Fallback/preview signup: server in `/api/auth/fallback` | hashed user id (server) / one per anonymous session (browser) |
| `trial_start` | Server only, `/api/billing/trial`, only when the trial is newly granted (not `alreadyClaimed`) | hashed user id — once per account |
| `checkout_start` | Server only, `/api/billing/ziina/checkout`, after a real Ziina payment intent + order are created. Sandbox-preview orders do **not** count | hashed order id |
| `payment_success` | Server only, Ziina webhook **and** `/api/billing/ziina/verify` when an order completes; test-mode orders do not count | same hashed order id in both places — webhook + verify together count once |

Browser events go through `POST /api/events` (`lib/analytics.ts`
`trackEvent()`, `sendBeacon` with fetch-keepalive fallback). The route
allowlist-validates every field, rejects server-only events from the
browser, caps payload size, and is rate-limited (120/min per client via
the existing API guard). Writes use the service-role Supabase client;
`funnel_events` has RLS enabled with no browser policies.

## One-time setup (Mohammed)

Events only persist after migration `0004` exists in the live Supabase
project. Until then every recorder silently no-ops and the site behaves
exactly as before — nothing breaks, but nothing is counted either.

1. Open Supabase → SQL Editor for the Apex Academy project.
2. Paste the whole of `supabase/migrations/0004_funnel_analytics_up.sql`
   and run it (it is idempotent — safe to run twice).
3. Confirm: `select count(*) from public.funnel_events;` returns a number.
4. Visit the live site (home, pricing, a Lesson 1), wait a minute, then
   `select event_name, route, created_at from public.funnel_events order by created_at desc limit 10;`
   should show your visits.

No new environment variables: it reuses `NEXT_PUBLIC_SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` already configured for billing.

## Weekly reading (Finance & Data sheet)

Run in Supabase SQL Editor each week (times are UTC; weeks start Monday).
Copy the result row into the **Apex Academy — Finance & Data** sheet,
one row per week, and note the date read.

```sql
-- Funnel counts per week (baseline month)
select
  date_trunc('week', created_at)::date as week_starting,
  count(*) filter (where event_name = 'page_visit')       as page_visits,
  count(distinct session_id) filter (where event_name = 'page_visit')
                                                            as visiting_browsers,
  count(*) filter (where event_name = 'lesson1_start')    as lesson1_starts,
  count(*) filter (where event_name = 'lesson1_complete') as lesson1_completes,
  count(*) filter (where event_name = 'account_created')  as accounts_created,
  count(*) filter (where event_name = 'trial_start')      as trials_started,
  count(*) filter (where event_name = 'pricing_view')     as pricing_views,
  count(*) filter (where event_name = 'checkout_start')   as checkouts_started,
  count(*) filter (where event_name = 'payment_success')  as payments_succeeded
from public.funnel_events
group by 1
order by 1 desc;
```

Useful breakdowns:

```sql
-- Page visits by route, last 7 days
select route, count(*) as visits, count(distinct session_id) as browsers
from public.funnel_events
where event_name = 'page_visit' and created_at >= now() - interval '7 days'
group by route order by visits desc;

-- Lesson 1 starts vs completes by course, last 30 days
select course_id,
  count(*) filter (where event_name = 'lesson1_start')    as starts,
  count(*) filter (where event_name = 'lesson1_complete') as completes
from public.funnel_events
where created_at >= now() - interval '30 days'
group by course_id order by starts desc;

-- Checkout/payment by plan and currency, last 30 days
select plan, currency,
  count(*) filter (where event_name = 'checkout_start')  as checkouts,
  count(*) filter (where event_name = 'payment_success') as payments
from public.funnel_events
where created_at >= now() - interval '30 days'
group by plan, currency order by checkouts desc;
```

Reading the funnel honestly:

- Conversion rates are **counts ratios**, not tracked individuals:
  e.g. lesson1_completes ÷ lesson1_starts, accounts ÷ lesson1_completes,
  payments ÷ checkouts. The anonymous session id links browser events
  (and trial/checkout when the browser supplied it), but payment_success
  is deliberately not linked to a browser session.
- `page_visit` is once per route per tab session, so it undercounts raw
  hits and overcounts nothing — treat it as "route reach", and
  `visiting_browsers` as the closest thing to unique visitors.
- Ad-blockers, private windows and cleared storage all lose events;
  baseline-month numbers are directional, not audited.
- Known small double-count risk: an account created by email and then
  immediately signed into via OAuth within 15 minutes could count
  `account_created` twice. Rare; noted rather than engineered around.

## Retention / housekeeping

Baseline month only, then review. Suggested: after the baseline review,
delete rows older than 13 months
(`delete from public.funnel_events where created_at < now() - interval '13 months';`)
or drop the table via `0004_funnel_analytics_down.sql` if the experiment ends.
