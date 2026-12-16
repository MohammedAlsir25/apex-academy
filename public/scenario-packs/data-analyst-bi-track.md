# data-analyst-bi-track — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Analysis workbook: grain spec, SQL funnel/cohorts, Python cleaning, experiment evaluation

## Submission checklist

1. Analysis workbook (one file, sections labelled; queries/code pasted with their actual outputs):
2. BLUF brief (300–500 words): Headline recommendation → quantified evidence → trade-off → next step (Lesson 11). Every number traceable to the workbook.
3. Reconciliation / self-check: channel sessions/signups sum to the stated totals and the headline rate is the weighted total (not the average of channel rates); cohort counts sum to total users; cleaned list length equals raw list length; experiment denominators match the supplied counts.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: fictional subscription product funnel (one fictional month)

Grain: `funnel_events` has **1 row per channel-day**; the table below is the month total per channel. Conversion = signups ÷ sessions, reported as a weighted total `SUM(signups)/SUM(sessions)` rounded to 1 decimal — never the average of channel rates.

| Channel | Sessions | Signups | Activated (of signups) | Paid (of activated) |
|---|---:|---:|---:|---:|
| Organic | 12,000 | 612 | 306 | 92 |
| Paid Search | 8,500 | 340 | 136 | 41 |
| Referral | 3,000 | 210 | 126 | 44 |
| **Total** | **23,500** | **1,162** | **568** | **177** |

### Cohort tier inputs (CASE, highest threshold first, explicit ELSE)

Monthly spend tiers: Enterprise ≥ $500; Growth ≥ $100 and < $500; Starter < $100. Cohort of 1,162 new users by monthly spend: 96 users spend ≥ $500; 388 spend $100–$499; 634 spend < $100; **44 have NULL monthly spend** (decide explicitly where NULL lands and count it — do not let ELSE absorb it silently). Cohort counts must sum to 1,162.

### Python cleaning inputs (session durations, minutes)

Raw list (40 values; `None` = missing): `[12, 8, None, 15, 22, 9, None, 31, 14, 480, 11, None, 18, 7, 25, None, 13, 19, 900, 10, None, 16, 21, 6, None, 28, 17, 12, None, 35, 9, 14, None, 720, 20, 11, None, 15, 24, None]`

That is 30 present values and 10 `None` values. (If your course variant used 14 missing values, state the count you actually cleaned — the supplied list above governs.) Rules: exclude `None` before computing the median; impute missing values with the sorted cohort median (not zero, not the mean); clamp spikes at a stated `max_cap` with a one-line justification (the course example used 120 minutes — justify or change it explicitly); preserve row count (40 in, 40 out) and show before/after.

### Experiment inputs (fictional A/B test, onboarding checklist)

| Arm | Visitors | Conversions | Refunds |
|---|---:|---:|---:|
| Control | 1,200 | 120 | 13 |
| Variant | 1,200 | 142 | 13 |

Guardrails: `minSamples = 500` visitors per arm before any call; refund rate is the guardrail KPI and must not worsen materially. Report per-arm rates, absolute difference in percentage points **and** relative lift separately, and claim no more certainty than these guardrails support (passing a sample-size floor is not a significance test).

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Metric definition, SQL funnel & cohorts, Python data cleaning, Experiment evaluation & guardrails, Funnel diagnosis & volume impact.

## Rubric (published before you start)

### Metric definition, SQL funnel & cohorts — 25 points (core)

Full marks: Grain and numerator/denominator stated before querying; conversion is weighted (SUM(signups)/SUM(sessions)), rounded to 1 decimal, channels sorted by the stated key; CASE tiers ordered highest-threshold-first with an explicit ELSE; query outputs match the submitted SQL

Common deductions: Averaging channel percentages into a headline rate; grain unstated so joins could inflate counts; CASE order lets Enterprise users land in Growth; output the query cannot produce

### Python data cleaning — 20 points (core)

Full marks: None values excluded before the median, imputed with the sorted cohort median (not zero, not mean); spikes clamped at a stated max_cap with a one-line justification; row count preserved; before/after shown

Common deductions: Zero- or mean-imputation; outlier rows deleted; cap chosen with no justification; cleaned output silently shorter than raw

### Experiment evaluation & guardrails — 20 points (core)

Full marks: Per-arm rates and relative lift computed correctly (absolute pp vs relative % distinguished); both arms checked against minSamples before any call; guardrail KPI read with the primary; decision follows the evidence (ship / don't ship / keep running) and claims no more certainty than the guardrails support

Common deductions: Calling a winner on an underpowered arm; lift reported as percentage points; guardrail ignored; "statistically proven" claimed when no significance test was run

### Funnel diagnosis & volume impact — 15 points (core)

Full marks: Opportunity ranked by incremental signups (audience × rate gain), with the arithmetic shown; a high-rate tiny stage is not ranked above a lower-rate large stage without the volume maths

Common deductions: Ranking by percentage improvement alone; gain asserted with no stage size

### Reconciliation & checks — 10 points

Full marks: Channel totals, cohort counts, cleaned row count and experiment denominators all tie to the supplied data; discrepancies named and explained

Common deductions: Totals that don't sum; headline rate that matches neither weighted nor stated method; silent exclusions

### BLUF brief communication — 10 points

Full marks: 300–500 words, recommendation first, evidence quantified with sample sizes, trade-off and next step explicit; no invented outcomes

Common deductions: Conclusion buried; numbers in the brief that appear nowhere in the workbook; over/under length

## Graded sample (SAMPLE)

Sample total: **86/100 — Pass (SAMPLE, not a real student)**

The sample defines grain as 1 row per channel-day in funnel_events and reports Organic 12,000 sessions / 612 signups (5.1%), Paid Search 8,500 / 340 (4.0%), Referral 3,000 / 210 (7.0%) — totals 23,500 sessions, 1,162 signups, weighted conversion 4.9%. Cohort tiers use ordered CASE WHEN thresholds. Cleaning imputes 14 None durations at the cohort median and clamps bot spikes at max_cap = 120 minutes, preserving row count. The experiment reads Control 10.0% vs Variant 11.8% on 1,200 visitors per arm (+18.0% relative lift, +1.8pp absolute), both arms above minSamples = 500, refunds flat at 1.1% — ship call made. Weaknesses: the brief's second paragraph quotes "average channel conversion of 5.4%" (the unweighted mean of 5.1/4.0/7.0) alongside the correct weighted 4.9% without noticing they differ; the CASE ELSE bucket silently absorbs users with NULL monthly spend into Starter; max_cap = 120 is asserted with no justification; and the brief calls the result "statistically proven", which the course's sample-size guardrail does not establish.

- Metric definition, SQL funnel & cohorts: 22/25 — Grain and denominator stated first; weighted rates correct and sorted; tiers highest-first. −3: ELSE sweeps NULL-spend users into Starter uncounted — the cohort table sums, but nobody knows how many Starters are actually unknown.
- Python data cleaning: 17/20 — Median imputation correct, clamping preserves sample size, before/after shown. −3: max_cap = 120 is a round number with no stated basis, and the brief doesn't say how many values were clamped, so the reader can't judge how much of the mean is cap.
- Experiment evaluation & guardrails: 17/20 — Rates, +18.0% relative lift vs +1.8pp, per-arm minSamples check and flat refund guardrail all correct; ship call follows. −3: "statistically proven" overclaims — passing a 500-per-arm floor is a guardrail, not a significance test, and the brief should say so.
- Funnel diagnosis & volume impact: 12/15 — Paid Search correctly prioritised by incremental signups over Referral's higher rate. −3: gain arithmetic uses the brief's unweighted 5.4% as the baseline rate, overstating the opportunity.
- Reconciliation & checks: 9/10 — Channel totals (23,500 / 1,162), cohort counts, cleaned row count and experiment denominators all tie. −1: the 5.4% vs 4.9% discrepancy is exactly what this check exists to catch, and it passed unnoticed.
- BLUF brief communication: 9/10 — Recommendation first, evidence quantified, trade-off named. −1: two different headline rates in one brief undermines the clarity the format is for.
