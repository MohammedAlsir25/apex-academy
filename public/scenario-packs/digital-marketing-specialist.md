# digital-marketing-specialist — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Campaign plan: unit economics, UTM evidence, bid/stop-loss governance

## Submission checklist

1. Campaign plan (the artefact), containing:
2. Launch brief (300–500 words): who the campaign targets, what the unit economics say, what would make you scale, pause or kill it, and which numbers are assumptions rather than evidence.
3. Reconciliation check: the numbers tie out — channel spend sums to total spend, channel customers sum to total new customers, blended CPA/ROAS are spend-weighted (not simple averages of channel ratios), and the max-CPC ceiling is consistent with the CVR used in the funnel model. Any mismatch is named and explained.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: “Ledgerly” expense tool for freelance designers (fictional)

Ledgerly is an invented expense-tracking tool. Supplied test-campaign data below is **planning/test data for assessment, not real results**. Conventions: attributed revenue window = **90 days** from signup; gross margin = **$15 per customer per month**; target CPA = **$75**; stop-loss rule = pause any ad set with zero conversions after spending **2× target CPA**; course gates: ROAS ≥ 3 and CAC payback ≤ 6 months.

### Channel test data (compute CTR/CPC/CVR/CPA/ROAS from these)

| Channel | Impressions | Clicks | Spend | New customers | Attributed revenue (90-day) |
|---|---:|---:|---:|---:|---:|
| Paid Search | 180,000 | 3,600 | $3,600 | 60 | $12,240 |
| Paid Social | 120,000 | 2,400 | $2,400 | 40 | $5,760 |
| **Total** | **300,000** | **6,000** | **$6,000** | **100** | **$18,000** |

Blended CPA/ROAS must be spend-weighted from the totals, not simple averages of channel ratios. Max CPC = target CPA × CVR, using the same CVR as your funnel model; also state clicks needed per customer at that CVR.

### Positioning, search and landing inputs

Audience: freelance designers who lose billable time reconciling client expenses. Supplied proof you may use (fictional, label it as supplied): a beta survey of 48 freelance designers in which 31 reported spending 2+ hours/month on expense reconciliation. You may **not** claim customer counts, ratings or testimonials beyond that. Queries to map by intent: “how to track client expenses” (informational), “expense tracker pricing” (transactional), “best expense app for freelancers” (comparison), “Ledgerly login” (navigational). Title tags must be < 60 characters. Landing-page facts: current page has full site navigation, pricing below the fold, and no proof near the CTA — spec the message-matched fix.

### UTM, lifecycle and A/B inputs

Naming rule to apply: every UTM value lowercase `snake_case` across `utm_source`/`utm_medium`/`utm_campaign`. Fix and resubmit these supplied broken URLs: `?utm_source=Google Ads&utm_medium=CPC&utm_campaign=Spring Launch`; `?utm_source=instagram&utm_medium=Paid Social&utm_campaign=spring-launch`. Lifecycle facts: onboarding emails currently trigger on signup, day 1, day 2, day 3, plus an activation nudge — redesign within the ≤ 3 emails in week one cap, branching on whether the user has activated (logged a first expense). A/B test baseline: current landing CVR from the table above; your test must change exactly one variable, with the primary metric and minimum runtime/sample stated before launch.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Positioning, search intent & CRO message match, Unit economics: funnel, ROAS, CAC payback, UTM governance & lifecycle attribution, Bid ceilings, stop-loss & A/B discipline.

## Rubric (published before you start)

### Positioning, search intent & CRO message match — 20 points (core)

Full marks: Headline names audience, problem, quantified outcome; informational vs transactional queries on correct page types; title tag < 60 chars; landing spec mirrors the ad promise, strips leaky nav, proof beside CTA and honestly sourced

Common deductions: Buzzword headline; pricing query sent to a blog guide; invented proof ("trusted by 2,000 freelancers") presented as fact

### Unit economics: funnel, ROAS, CAC payback — 25 points (core)

Full marks: CTR/CPC/CVR/CPA computed correctly from supplied inputs; ROAS, CAC and margin payback correct; both gates (ROAS ≥ 3, payback ≤ 6) applied; revenue window and margin source stated

Common deductions: Payback computed on revenue instead of gross margin; ROAS quoted with no revenue window; scaling recommended when only one gate passes

### UTM governance & lifecycle attribution — 20 points (core)

Full marks: Every submitted URL lowercase snake_case across source/medium/campaign; naming rule stated; onboarding branches on activation behaviour within the ≤ 3/week cap

Common deductions: One Google Ads / mixed-case link fragmenting reporting; same blast sequence for activated and unactivated users; cap breached by trigger emails

### Bid ceilings, stop-loss & A/B discipline — 15 points (core)

Full marks: Max CPC = target CPA × CVR with clicks-needed; 2× target-CPA stop-loss stated and applied to the supplied campaign; A/B spec changes exactly one variable

Common deductions: Bid ceiling guessed above what CVR supports; no pause rule; A/B variant changing headline and offer together

### Reconciliation & internal consistency — 10 points

Full marks: Channel spend/customers sum to totals; blended ratios spend-weighted; ceiling CVR matches funnel CVR; mismatches named

Common deductions: Blended ROAS as a simple average of channel ROAS; totals that don't sum; silent assumption changes

### Brief communication — 10 points

Full marks: 300–500 words, plain language, assumptions labelled, scale/pause decision tied to the gates, no invented outcomes

Common deductions: "Profitable growth guaranteed"; vanity metrics (impressions) as the success claim; assumptions presented as results

## Graded sample (SAMPLE)

Sample total: **85/100 — Pass (SAMPLE, not a real student)**

The sample plan positions the expense tool for freelance designers with a clear outcome headline, maps "how to track client expenses" to a guide and "expense tracker pricing" to the pricing page, and specs a message-matched landing page — but puts "trusted by 2,000 freelancers" beside the CTA with no source, and one title tag runs to 68 characters. Unit economics from the supplied test data are computed correctly: 300,000 impressions, 6,000 clicks, $6,000 spend, 100 new customers → CTR 2.00%, CPC $1.00, CVR 1.67%, CPA $60; attributed revenue $18,000 → ROAS 3.00; CAC $60 with $15/month gross margin → payback 4.0 months, so both course gates pass. Max CPC at a $75 target CPA is $75 × 1.67% = $1.25, above the actual $1.00 CPC; the stop-loss pauses any zero-conversion set at $150. Weaknesses: the headline ROAS never states the revenue window (the pack defines it; the brief doesn't repeat it), one paid-search URL carries utm_source=Google Ads in mixed case with a space, the onboarding sequence sends 4 emails in week one once triggers are counted, the A/B test changes headline and proof together, and blended ROAS is reported as a simple average of the channel figures (search $3,600 → ROAS 3.40; social $2,400 → ROAS 2.40; simple average 2.90) instead of the spend-weighted 3.00 the totals actually give.

- Positioning, intent & CRO: 17/20 — Headline, intent split and message match are exactly right. −3: unsourced "trusted by 2,000 freelancers" proof claim, and a 68-character title tag against the Lesson 3 limit.
- Unit economics: 22/25 — Every figure computes and both gates are applied correctly, payback on margin not revenue. −3: revenue window unstated in the brief, and no downside case (what CVR drop breaks the payback gate?).
- UTM governance & lifecycle: 17/20 — Naming rule is clear and onboarding branches on activation. −3: one utm_source=Google Ads link breaks the rule the plan itself sets; week-one email count is 4, over the ≤ 3 cap.
- Bid ceilings, stop-loss & A/B: 12/15 — Max CPC and the $150 stop-loss are correct and applied. −3: the A/B variant changes headline and proof at once, so a win would teach nothing (Lesson 10).
- Reconciliation: 9/10 — Channel spend ($3,600 + $2,400) and customers sum to totals; ceiling CVR matches funnel CVR. −1: blended ROAS reported as a simple average (2.90) rather than spend-weighted (3.00) — the self-check should have caught it.
- Brief communication: 8/10 — Plain, specific, decision tied to the gates. −2: "ready to scale profitably" overclaims a single supplied test dataset with no downside case.
