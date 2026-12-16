# fullstack-web-typescript — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Runnable code pack + API contract + test-evidence table

## Submission checklist

1. Code pack — one runnable JavaScript/TypeScript module (or small set of files) assembling the functions built across the course, adapted to one coherent task-and-billing app:
2. API contract table (Lesson 4): each endpoint with verb, resource URL, success status (e.g. 201 Created), and error mapping (400/422 validation, 401 vs 403, 409 conflict, 429 rate-limited) — consistent with what the code actually returns.
3. Caching & rollback note (Lesson 11, half a page): Cache-Control choice for authenticated vs public responses, and the optimistic-update snapshot/rollback sequence when PATCH /api/tasks/:id fails.
4. Architecture brief (300–500 words): how state, API boundary, SQL model, and failure modes fit together, and the weakest point of the learner's own design. (This keeps the current brief prompt as the cover note, not the whole submission.)
5. Reconciliation / self-check: a test-evidence table of at least 12 checks the learner actually ran (input → expected → actual), which must include: blank-title rejection, original state unmutated after toggle, pageSize clamped at 50, float amountCents rejected, cross-tenant access returns 403, the (maxRequests+1)th call in the window is blocked, and the same webhook eventId delivered twice credits once. One number must reconcile across the pack (e.g. meta.totalItems equals the filtered task count; webhook credits sum to the sum of unique events).

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: fictional task-and-billing app — starter requirements and fixtures

Build one coherent module set. Conventions: currency whitelist **USD/EUR/GBP** only; money is integer `amountCents` (floats and negatives rejected); pagination clamps `page ≥ 1` and `pageSize ≤ 50`; rate limit **5 requests per 60-second sliding window** per user (the 6th call in the window is blocked, with accurate `remaining` and a retry-after hint); authenticated responses are `private, no-store`, public assets cacheable.

### Seed tasks (tenant `acme`; `done` defaults false, `priority` defaults `normal`, titles trimmed, blank-after-trim rejected)

| id | tenantId | title | priority | done |
|---|---|---|---|---|
| t1 | acme | "  Ship invoice export  " | high | false |
| t2 | acme | "Fix Login redirect" | high | false |
| t3 | acme | "login page copy" | normal | true |
| t4 | acme | "Audit billing webhook" | high | false |
| t5 | acme | "Update docs" | low | false |
| t6 | globex | "Globex secret task" | high | false |

Filter/search must compose case-insensitively (e.g. search `LOGIN` matches t2 and t3); sort must be deterministic including ties (state your tie-breaker). For the pagination reconciliation, the filtered `acme` set above has 5 tasks; also run one synthetic 23-task filtered set of your construction and show `meta.totalItems` equals the filtered count with `pageSize: 500` clamped to 50. Toggling a task must return new array/object references and leave the input unmutated — prove it in the test table.

### Validation, auth and webhook fixtures

- Invoice validator cases: `{amountCents: 4900, currency: "USD", email: "ops@acme.example"}` valid; `amountCents: 19.99` rejected; `amountCents: -500` rejected; `currency: "AED"` rejected (not whitelisted); `email: "a@b."` must be rejected as malformed; blank title `"   "` rejected. Errors are field-level; creation returns **201**, validation **400/422** (never 200 with an error body).
- Auth matrix for `GET /api/tasks/t1`: no session → **401**; signed-in user from tenant `globex` → **403** (cross-tenant/IDOR); owner in `acme` → **200**; `acme` admin → **200**.
- Webhook events: `evt_1042` credit 4900 cents delivered **twice** (second delivery returns `DUPLICATE_SKIPPED`, credited once); `evt_1043` credit 2500 cents once. Ledger total must reconcile to unique events only. Ledger updates are immutable.
- API contract must cover at least: `POST /api/tasks`, `GET /api/tasks`, `PATCH /api/tasks/:id`, `POST /api/invoices`, plus error mapping 400/422, 401 vs 403, 409 conflict, 429 rate-limited — consistent with what your code returns. The rollback note must cover a failed `PATCH /api/tasks/:id`, including the 409 case where the server version changed meanwhile.

### SQL seed (accounts/subscriptions)

```sql
-- accounts(account_id, tenant_id, name)
-- subscriptions(subscription_id, account_id, plan, status)
-- Seed facts: account 1 (acme) has an active pro subscription;
-- account 2 (acme) has a cancelled pro subscription;
-- account 3 (globex) has an active pro subscription and an active basic subscription.
```

Your query: explicit columns, join on `account_id`, filter `status = 'active'` and `plan = 'pro'`, deterministic `ORDER BY` with a tie-breaker, one row per account-subscription pair with no fan-out duplication.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Immutable state, filtering & pagination, REST contract & runtime validation, Authorization, rate limiting & webhook idempotency, Test evidence & reconciliation.

## Rubric (published before you start)

### Immutable state, filtering & pagination — 15 points (core)

Full marks: Models normalised (trimmed title, defaulted priority, blank title rejected); toggle returns a new array/object and the test table proves the input is unmutated; filter + search compose case-insensitively; sort is deterministic including ties; pagination clamps page ≥1 and pageSize ≤50 with correct totalPages/hasNext

Common deductions: In-place mutation; search breaks on empty string; equal-priority order changes between runs; pageSize 500 honoured

### REST contract & runtime validation — 20 points (core)

Full marks: Plural resource URLs with correct verbs; 201 on create, 400/422 on invalid input (never 200 with an error body), 401/403 distinguished; validator rejects float/negative amountCents, unsupported currency, and malformed email with field-level errors; contract table matches code behaviour

Common deductions: GET /api/createInvoice; validation only in TypeScript types (erased at runtime); money handled as float dollars; contract promises statuses the code never returns

### SQL relational query — 10 points

Full marks: Explicit columns, correct join key, status = 'active' filter, deterministic ORDER BY; query returns one row per account-subscription pair with no fan-out duplication

Common deductions: SELECT *; missing status filter returns cancelled trials; unstable ordering

### Authorization, rate limiting & webhook idempotency — 25 points (core)

Full marks: Unauthenticated → 401, cross-tenant → 403, owner/admin → 200, proven in test table; limiter prunes timestamps outside the sliding window and blocks at the limit with accurate remaining; duplicate eventId returns DUPLICATE_SKIPPED and credits exactly once, ledger updated immutably

Common deductions: Ownership check missing (IDOR); fixed-window counter that resets early; webhook credits on every retry; limiter counts expired timestamps

### Caching boundaries & optimistic rollback — 10 points

Full marks: Authenticated responses private, no-store, public assets cacheable, and the note says why they differ; rollback snapshots prior state before the optimistic flip and restores it with a user-visible retry message on failure

Common deductions: Private /api/me data in a shared CDN cache; optimistic update with no snapshot; failure silently swallowed

### Test evidence & reconciliation — 10 points (core)

Full marks: ≥12 run checks with input/expected/actual including every mandated edge case in §2.5; reconciled number ties out; failures found during testing are reported and fixed or named as known gaps

Common deductions: Test table lists only happy paths; expected results copied from code output without independent expectation; totals that don't tie

### Architecture brief communication — 10 points

Full marks: 300–500 words, plain language, design choices tied to failure modes (stale UI, IDOR leak, double credit); weakest point of own design named honestly

Common deductions: Buzzword tour ("scalable, robust, production-ready") with no failure modes; claims the code doesn't support; over/under length

## Graded sample (SAMPLE)

Sample total: **83/100 — Pass (SAMPLE, not a real student)**

The sample code pack assembles all nine functions into one module with consistent naming. State updates are immutable and the test table proves the input array is unmutated; pagination clamps correctly (pageSize: 500 → 50, meta.totalItems reconciles with the filtered count of 23). The validator rejects amountCents: 19.99 and currency "AED" (not in the USD/EUR/GBP whitelist) with field-level errors, and the contract table maps creation to POST /api/invoices → 201, validation to 422. The SQL joins accounts to subscriptions, filters active pro plans, and orders by account_id. canAccessResource returns 401/403/200 correctly across the three test rows; the duplicate webhook test shows evt_1042 credited once ($49.00) with the retry returning DUPLICATE_SKIPPED. Weaknesses: queryTasks sort has no tie-breaker, so equal-priority tasks can reorder between runs; the email check accepts "a@b." as valid; the rate limiter is in-memory only and the brief doesn't name that limitation or return a retry-after hint; the rollback note snapshots state but doesn't handle a 409 conflict where the server version changed meanwhile; the test table has 14 checks but none for empty search string. The brief (421 words) is specific about failure modes but calls the result "production-ready" without qualification.

- Immutable state, filtering & pagination: 13/15 — Immutability proven, clamping correct, totals reconcile. −2: no sort tie-breaker — equal-priority order is not deterministic.
- REST contract & runtime validation: 17/20 — Contract and code agree; integer-cents and currency rules enforced. −3: email validation is @-and-. only and passes "a@b."; the brief doesn't acknowledge the weakness.
- SQL relational query: 8/10 — Correct join, filter, explicit columns. −2: no secondary sort key, so rows with equal account_id ordering rely on the database's mood.
- Authorization, rate limiting & idempotency: 21/25 — IDOR guard and webhook deduplication are exactly right and test-proven. −4: in-memory limiter limitation unnamed, and blocked callers get no retry-after information.
- Caching boundaries & optimistic rollback: 7/10 — private, no-store correctly applied to authenticated responses; snapshot/rollback sequence clear. −3: no handling for a 409 version conflict during rollback.
- Test evidence & reconciliation: 8/10 — 14 checks, all mandated edge cases present, totals tie out. −2: no empty-search or blank-title-after-trim row beyond the mandated set — coverage stops at the checklist.
- Architecture brief communication: 9/10 — Failure-mode-driven and honest about the limiter. −1: "production-ready" overclaims a module with no server, database, or deployment behind it.
