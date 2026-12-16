# sql-relational-mastery — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Query pack (4 runnable queries) + architecture brief + reconciliation

## Submission checklist

1. Query pack — four runnable queries against the course tables (customers, orders, invoices, accounts):
2. Architecture brief (300–500 words): why explicit columns, IS NOT NULL and LEFT JOIN protect churn audits; WHERE vs HAVING ordering; how the CTE prevents join fan-out double-counting. (This keeps the current brief prompt — it is a good prompt.)
3. Reconciliation check: one number in the brief traced back to a query result (e.g. regional totals sum to total paid revenue), with any excluded rows (refunded, NULL region) counted and explained.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Where the data lives (read this first)

The tables for this capstone live **in the course environment** — run your four queries there against the course tables exactly as seeded. This pack states the schema and seed facts so your brief and reconciliation can be checked; if anything here ever disagrees with the live course tables, the live tables govern and you must name the discrepancy in your reconciliation.

### Schema (course tables)

```sql
customers(customer_id, customer_name, region)        -- region may be NULL
orders(order_id, customer_id, status, amount)        -- status includes 'paid' and 'refunded'
invoices(invoice_id, account_id, status, amount)     -- status includes 'paid'
accounts(account_id, account_name, region)
```

Relationships: `orders.customer_id -> customers.customer_id`; `invoices.account_id -> accounts.account_id`. Money amounts are in whole dollars as seeded.

### Seed facts your queries and reconciliation must account for

- Exactly **2 customers have zero orders** — Q1's LEFT JOIN must surface them; an INNER JOIN would silently hide them from a churn audit.
- Exactly **1 customer row has a NULL region** — test it with `IS NULL` / `IS NOT NULL`, never `= NULL`, and count it in the reconciliation with an owner/follow-up.
- Exactly **1 order is `refunded`** — it must be filtered in `WHERE` (before `GROUP BY`) so it never inflates regional revenue; count it as an excluded row.
- Q2 regional revenue uses paid orders only, grouped by region; state and justify your `HAVING` threshold in one sentence (an unjustified round number is a deduction).
- Q3 pre-aggregates paid-invoice LTV in a CTE before joining to accounts, so join fan-out cannot double-count; Q4 ranks with `ROW_NUMBER() OVER (PARTITION BY region ORDER BY ltv DESC, <tie-breaker>)` — include a deterministic tie-breaker and decide explicitly whether zero-LTV accounts appear on the leaderboard.
- Reconciliation: regional paid totals must sum to the total paid revenue from the same tables; excluded rows (refunded, NULL region) are counted and explained, not plugged.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Query correctness & explicit columns, JOIN & NULL retention hygiene, Aggregation discipline (WHERE vs HAVING), CTE isolation & window partitioning.

## Rubric (published before you start)

### Query correctness & explicit columns — 20 points (core)

Full marks: All four queries run as submitted; explicit column lists (no SELECT *); deterministic ORDER BY; aliases readable (total_revenue, not sum1)

Common deductions: Query errors; SELECT *; unstable sort; cryptic aliases

### JOIN & NULL retention hygiene — 20 points (core)

Full marks: Q1 uses LEFT JOIN so zero-order customers appear; IS NOT NULL / IS NULL used correctly (never = NULL); brief explains what an INNER JOIN would silently hide

Common deductions: Zero-order accounts dropped; NULL compared with =; retention claim asserted, not shown

### Aggregation discipline (WHERE vs HAVING) — 20 points (core)

Full marks: Refunded/unpaid rows filtered in WHERE before GROUP BY; HAVING only filters aggregated buckets; threshold justified in one sentence

Common deductions: Refunds inflating revenue; HAVING used as row filter; unexplained magic threshold

### CTE isolation & window partitioning — 20 points (core)

Full marks: LTV pre-aggregated in a CTE before joining (no fan-out); ROW_NUMBER() partitioned by region, ordered by LTV with a tie-breaker; row detail preserved

Common deductions: Join-then-sum double-counting; rank collapses rows; ties broken arbitrarily

### Data-quality & reconciliation — 10 points

Full marks: Excluded rows counted (refunded, NULL region); regional totals reconciled to grand total; discrepancies explained, not hidden

Common deductions: Numbers that don't tie out; silent exclusions

### Brief communication — 10 points

Full marks: 300–500 words, plain language, each design choice tied to a business risk (churn invisibility, refund inflation, double-counting); no invented outcomes

Common deductions: Jargon without consequence; claims the queries don't support; over/under length

## Graded sample (SAMPLE)

Sample total: **84/100 — Pass (SAMPLE, not a real student)**

The sample query pack selects explicit columns throughout with readable aliases. Q1 left-joins customers to orders and flags region IS NULL, correctly surfacing two zero-order accounts. Q2 filters status = 'paid' in WHERE, groups by region, and applies HAVING SUM(amount) >= 500 — but never says why 500. Q3 pre-aggregates paid invoice LTV in a CTE, then inner-joins to accounts for the leaderboard, so zero-LTV accounts vanish from Q4 even though Q1 proved they exist. The window ranks by LTV with no tie-breaker. The brief (412 words) explains churn invisibility and refund inflation clearly, reconciles regional revenue to the paid grand total, counts 1 refunded and 1 NULL-region row excluded — but claims the warehouse "guarantees no churn account is missed", which Q4 contradicts.

- Query correctness & explicit columns: 17/20 — All four queries run; explicit columns and aliases are clean. −3: Q4 sort is not deterministic when LTV ties.
- JOIN & NULL retention hygiene: 15/20 — Q1 is exactly right — zero-order accounts visible, NULL tested properly. −5: Q4's INNER JOIN then drops those same accounts from the leaderboard; the brief doesn't notice the contradiction.
- Aggregation discipline: 18/20 — Refunded rows removed in WHERE before grouping; HAVING correctly post-aggregation. −2: the 500 threshold is a magic number — one sentence of justification would earn it back.
- CTE isolation & window partitioning: 16/20 — CTE pre-aggregation prevents fan-out; partition is correct. −4: no tie-breaker in ORDER BY ltv DESC, so equal-LTV ranks can swap between runs.
- Data-quality & reconciliation: 9/10 — Regional totals tie to paid grand total; exclusions counted and explained. −1: NULL-region row counted but not assigned an owner/follow-up.
- Brief communication: 9/10 — Plain, specific, every choice tied to a risk. −1: "guarantees no churn account is missed" overclaims what the queries prove.
