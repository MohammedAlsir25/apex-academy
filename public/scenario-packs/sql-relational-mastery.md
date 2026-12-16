# sql-relational-mastery — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Query pack (Q1–Q4 runnable queries) + brief (300–500 words) with reconciliation.

Dialect: Postgres-style SQL as taught in the browser engine (`LIMIT`, single-quoted strings, `paid = 1` flag on invoices).

## The assignment — Q1–Q4

> **Q1 — Retention gap audit.** List **every** customer, including customers with no paid orders. Columns: `id, name, region, paid_order_count`. Count only paid orders; customers with none must show `0`, not disappear and not show NULL. Sort by `id` ascending.
>
> **Q2 — Regional paid revenue.** For each region, show `region, paid_orders, total_revenue` from **paid orders only**, excluding customers whose region is NULL. Keep only regions with total paid revenue of **at least $500** — this is Finance's reporting floor: below it, a region is reviewed manually rather than reported. Sort by `total_revenue` descending, then `region` ascending.
>
> **Q3 — Paid revenue per account (CTE).** Using a CTE that pre-aggregates invoices **before** joining, list **every** account with `id, company, region, paid_revenue_to_date`, where paid revenue is the sum of `amount - discount` over paid invoices only. Accounts with no paid invoices show `0`. Sort by `region`, then `paid_revenue_to_date` descending, then `id`. (This is paid revenue to date, not lifetime value.)
>
> **Q4 — Regional leaderboard.** Rank accounts within their region by paid revenue to date, highest first, as `regional_rank`, using `ROW_NUMBER() OVER (PARTITION BY …)`. Include **every** account — zero-revenue accounts rank last in their region, they do not vanish. Ties must break deterministically. Columns: `id, company, region, paid_revenue_to_date, regional_rank`. Sort by `region`, then `regional_rank`.

## Brief specification

- **Length:** 300–500 words.
- **Must cover:** (1) why explicit columns, `IS NOT NULL` handling and `LEFT JOIN` protect the retention audit — naming C3/C8 and C7 from your own Q1 result; (2) `WHERE` vs `HAVING` ordering, the refunded $500, and why the $500 Finance floor is a reporting rule, not a performance judgement; (3) how CTE pre-aggregation prevents fan-out, with the A6 zero-revenue and tie-breaker decisions stated.
- **Reconciliation (numbers must match your results):** reported regions $2,500 + APAC $450 + NULL-region $210 = grand paid $3,160; excluded rows counted (1 refunded, 1 NULL-region customer, 2 unpaid invoices in Q3/Q4).
- **Precision rules:** zero paid orders is a *retention signal to audit*, not proof of churn; `paid_revenue_to_date` is not LTV; no invented outcomes, employers or salary claims.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** The tables are seeded in the capstone environment exactly as shown; run your four queries there. If anything here ever disagrees with the seeded tables, the seeded tables govern and you must name the discrepancy in your reconciliation.

### Schema (canonical — matches the lesson seeds)

```sql
customers(id, name, plan, region)                    -- region may be NULL
orders(order_id, customer_id, status, amount)        -- status: 'paid' | 'refunded'; customer_id -> customers.id
accounts(id, company, region)
invoices(invoice_id, customer_id, amount, discount, paid)
                                                     -- paid: 1 = paid, 0 = unpaid; customer_id -> accounts.id
```

Money is whole dollars. Net invoice value = `amount - discount`.

### Seed data

```sql
INSERT INTO customers VALUES
('C1','Acme Robotics','Enterprise','NA'),
('C2','Beacon Health','Pro','EU'),
('C3','Cedar Labs','Starter','NA'),        -- zero orders
('C4','Delta Logistics','Enterprise','APAC'),
('C5','Ember Health','Pro','EU'),
('C6','Falcon Ops','Pro','NA'),
('C7','Grove Works','Starter',NULL),       -- the one NULL region
('C8','Harbor Bio','Starter','APAC');      -- zero orders

INSERT INTO orders VALUES
(101,'C1','paid',600),(102,'C1','paid',400),(103,'C2','paid',320),
(104,'C4','paid',450),(105,'C5','paid',240),(106,'C6','paid',500),
(107,'C6','refunded',500),                -- the one refund; must never enter revenue
(108,'C7','paid',210),                    -- paid, but NULL-region customer
(109,'C2','paid',180),(110,'C5','paid',260);

INSERT INTO accounts VALUES
('A1','Northstar Ops','NA'),('A2','Harbor Systems','NA'),  -- deliberate revenue tie (800)
('A3','Beacon EU','EU'),('A4','Delta Ops','APAC'),         -- deliberate revenue tie (580)
('A5','Ember Health EU','EU'),
('A6','Falcon Labs','NA'),                                  -- zero paid revenue (only an unpaid invoice)
('A7','Grove APAC','APAC');

INSERT INTO invoices VALUES
('INV-1','A1',500,50,1),('INV-2','A1',350,0,1),   -- A1 net paid = 800
('INV-3','A2',900,100,1),                          -- A2 net paid = 800 (tie)
('INV-4','A3',420,0,1),
('INV-5','A4',700,120,1),                          -- A4 net paid = 580
('INV-6','A5',300,0,1),('INV-7','A5',260,10,1),    -- A5 net paid = 550
('INV-8','A6',900,0,0),                            -- unpaid trap: A6 paid revenue = 0
('INV-9','A7',580,0,1),                            -- A7 net paid = 580 (tie)
('INV-10','A3',1000,0,0);                          -- unpaid trap: must not lift A3
```

**Seed facts:** exactly 2 zero-order customers (C3 Cedar Labs, C8 Harbor Bio) · exactly 1 NULL region (C7 Grove Works, who *does* have a paid order) · exactly 1 refunded order (107, $500) · 2 unpaid invoices (INV-8, INV-10) · revenue ties in NA (800/800) and APAC (580/580) · 1 zero-paid-revenue account (A6 Falcon Labs).

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Query correctness & explicit columns, JOIN & NULL retention hygiene, Aggregation discipline (WHERE vs HAVING), CTE isolation & window partitioning.

## Rubric (published before you start)

### Query correctness & explicit columns — 20 points (core)

Full marks: All four queries run as submitted; explicit column lists (no SELECT *); deterministic ORDER BY; aliases readable (total_revenue, not sum1)

Common deductions: Query errors; SELECT *; unstable sort; cryptic aliases

### JOIN & NULL retention hygiene — 20 points (core)

Full marks: Q1 LEFT JOIN returns all 8 customers with C3/C8 at 0 and C7 NULL region visible; IS NULL / IS NOT NULL used correctly (never = NULL); Q4 keeps zero-revenue A6 ranked, not vanished

Common deductions: Zero-order customers dropped (INNER JOIN gives 6 rows); COUNT(*) giving zeros a count of 1; NULL compared with =; zero orders claimed as proof of churn

### Aggregation discipline (WHERE vs HAVING) — 20 points (core)

Full marks: Refunded $500 and NULL region filtered in WHERE before GROUP BY; HAVING applies the $500 Finance reporting floor to aggregated buckets; Q2 returns exactly NA 1500 and EU 1000

Common deductions: Refund inflating NA to 2000; HAVING used as row filter; $500 floor described as a performance judgement instead of a reporting rule

### CTE isolation & window partitioning — 20 points (core)

Full marks: Paid revenue to date pre-aggregated in a CTE before joining (no fan-out, discounts applied, unpaid excluded, A6 at 0); ROW_NUMBER() partitioned by region with a deterministic id tie-breaker; row detail preserved

Common deductions: Join-then-sum double-counting; discounts ignored (A1 850); unpaid invoices counted (A3 1420); rank collapses rows; ties broken arbitrarily

### Data-quality & reconciliation — 10 points

Full marks: Reported $2,500 + APAC $450 + NULL-region $210 reconciled to grand paid $3,160; excluded rows counted (1 refunded, 1 NULL-region, 2 unpaid); discrepancies explained, not hidden

Common deductions: Numbers that don't tie out; silent exclusions

### Brief communication — 10 points

Full marks: 300–500 words, plain language, evidence named from your own results (C3/C8, C7, A6, tie-breaker); precision kept — zero orders are a signal to audit, paid revenue to date is not LTV; no invented outcomes

Common deductions: Jargon without consequence; claims the queries don't support; over/under length

## Graded sample (SAMPLE)

Sample total: **84/100 — Pass (SAMPLE, not a real student)**

The sample query pack selects explicit columns throughout with readable aliases. Q1 left-joins customers to paid orders and returns all 8 customers, C3 and C8 at zero and C7 with a NULL region. Q2 filters status = 'paid' and region IS NOT NULL in WHERE, groups by region, and applies the $500 Finance floor in HAVING, returning NA 1500 and EU 1000. Q3 pre-aggregates paid revenue to date in a CTE and left-joins it back, so A6 appears at 0 with discounts applied and unpaid invoices excluded. Q4 partitions ROW_NUMBER() by region and ranks A6 last in NA — but the window ORDER BY has no tie-breaker, so the NA 800 tie and APAC 580 tie can swap ranks between runs. The brief (412 words) reconciles $2,500 reported + $450 APAC + $210 NULL-region to the $3,160 grand paid total and counts the excluded rows — but calls C3 and C8 "churned customers" when zero paid orders are only a retention signal to audit, and describes the $500 floor as regions "failing to perform" instead of a reporting rule.

- Query correctness & explicit columns: 17/20 — All four queries run; explicit columns and aliases are clean. −3: Q4 sort is not deterministic when paid revenue ties (NA 800, APAC 580).
- JOIN & NULL retention hygiene: 15/20 — Q1 is exactly right — all 8 customers, C3/C8 at zero, C7 NULL region visible, and A6 stays ranked in Q4. −5: the brief then calls C3 and C8 churned, claiming more than zero paid orders prove.
- Aggregation discipline: 18/20 — Refunded $500 removed in WHERE before grouping; HAVING floor correctly post-aggregation. −2: the brief frames the $500 Finance floor as a performance judgement rather than a reporting rule.
- CTE isolation & window partitioning: 16/20 — CTE pre-aggregation prevents fan-out; partition is correct and A6 is retained at 0. −4: no id tie-breaker in the window ORDER BY, so tied ranks can swap between runs.
- Data-quality & reconciliation: 9/10 — $2,500 + $450 + $210 ties to the $3,160 grand paid total; exclusions counted. −1: the NULL-region customer is counted but given no owner or follow-up.
- Brief communication: 9/10 — Plain and specific, evidence named from the results. −1: "churned customers" overclaims what zero paid orders prove.
