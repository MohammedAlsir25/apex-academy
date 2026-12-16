# agile-project-management — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Delivery playbook: charter/WBS, PERT + critical path, velocity + RICE backlog, EMV risk register

## Submission checklist

1. Delivery playbook (the artefact), containing:
2. Delivery brief (300–500 words): what will launch, when the forecast says it lands and with what uncertainty, what was cut and why, and what the reserve does and does not cover. Planning targets must be labelled as targets, not results.
3. Reconciliation check: the numbers tie out — deferred RICE items are excluded from the remaining-points forecast; PERT expected values (not most-likely values) feed the critical-path tracks; track slack sums back to projectDays − track total; EMV line items sum to the stated reserve. Any mismatch is named and explained, not hidden.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: “Northloop” onboarding-portal v1 (fictional)

Northloop is an invented B2B SaaS company launching a self-serve onboarding portal. Planning conventions: 2-week sprints; story points are relative team points (not hours); RICE Reach = users affected **per quarter**; RICE Impact scale 0.25/0.5/1/2/3; Confidence is a proportion (0–1); RICE Effort = person-weeks (separate from story points — do not conflate them).

| Charter input | Supplied value |
|---|---|
| KPI baseline | 42% of new accounts complete onboarding within 7 days |
| KPI target (a target, not a result) | 60% within 7 days, measured 8 weeks after launch |
| In scope | Account setup checklist, password reset, billing-details capture, help centre, reporting export |
| Explicitly out of scope | Native mobile apps; live chat; migrating accounts older than 2 years |
| Uncertainty | Payment-provider webhook behaviour is unproven; content/help-centre work is well understood |
| Launch criteria | Critical-path work complete; QA/release gate passed; no open P1 defects |

### Velocity history and remaining backlog

Velocity (points completed per sprint, last 4 sprints): **18, 22, 20, 24**.

| Backlog item | Story points | RICE Reach /quarter | RICE Impact | RICE Confidence | RICE Effort (person-weeks) |
|---|---:|---:|---:|---:|---:|
| Onboarding checklist | 26 | 2,000 | 2 | 0.8 | 2 |
| Password-reset fix | 8 | 1,200 | 1 | 0.9 | 1 |
| Reporting export | 24 | 600 | 1 | 0.7 | 4 |
| Enterprise widget | 13 | 40 | 3 | 0.5 | 12 |
| Mandatory QA, release and launch gate (not RICE-ranked) | 13 | — | — | — | — |
| **Total remaining before any cut** | **84** | | | | |

State your cut line explicitly. Whatever you defer must leave the remaining-points forecast; the mandatory QA/release points cannot be deferred.

### PERT estimates and dependency tracks

PERT tasks (days: Optimistic / Most likely / Pessimistic): API integration **4 / 7 / 16**; data migration **3 / 5 / 13**; checkout UI **2 / 4 / 6**. Use expected values, not most-likely values, in the tracks.

Other supplied expected durations (days): payment webhook handling 5; QA/release 4; onboarding content 6; help centre 3; staff training 3.

| Track | Composition (in dependency order) |
|---|---|
| A | API integration → payment webhook handling → QA/release |
| B | Checkout UI → onboarding content → help centre |
| C | Data migration → staff training |

### Risk register inputs

| Risk | Probability | Cost impact if it occurs | Suggested owner role | Trigger to watch |
|---|---:|---:|---|---|
| Payment-provider delay | 0.30 | $20,000 | Tech Lead | Sandbox webhook tests still failing 10 days before launch |
| Compliance review overrun | 0.25 | $16,000 | Product Manager | Review not booked by end of sprint 2 |
| Key developer unavailable | 0.20 | $15,000 | Delivery Manager | Single-person knowledge of API integration remains at sprint 3 |

### Governance inputs

Roles available for RACI: Product Manager, Tech Lead, Delivery Manager, QA Lead, VP Product. Deliverables needing exactly one Accountable each: scope/cut-line decision, technical design, QA/release gate, launch go/no-go. Amber-escalation facts to use: API integration is forecast 3 days late; the delay sits on the critical track; two recovery options you may cost are (a) overtime/weekend working quoted at $4,500, (b) deferring reporting export, which frees 24 points but removes a launch-scope item. Retrospective observation to use: in the last sprint, 6 of 9 stories entered QA without acceptance criteria and 4 bounced back.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Charter, WBS & testable stories, PERT estimation & critical path, Velocity forecast & RICE backlog, Risk register & EMV reserve, RACI, escalation & retrospective governance.

## Rubric (published before you start)

### Charter, WBS & testable stories — 15 points (core)

Full marks: Measurable KPI with baseline/target; explicit out-of-scope fence; cadence justified; WBS slices 1–3 days incl. QA; two stories with Given/When/Then criteria and a Definition of Done

Common deductions: Vague KPI ("improve onboarding"); no out-of-scope list; multi-week monolith tasks; stories with no testable criteria

### PERT estimation & critical path — 20 points (core)

Full marks: PERT formula applied correctly with standard deviations; tracks summed from expected values; critical track identified; slack correct for every track

Common deductions: Most-likely value used as the estimate; slack arithmetic slips; critical path asserted without track totals

### Velocity forecast & RICE backlog — 20 points (core)

Full marks: Average velocity from supplied history; sprints rounded up; every RICE input shown and ranking correct; cut line named with deferred items listed

Common deductions: Forecast rounded down or to nearest; RICE scores with hidden inputs; ranking that contradicts the scores; no cut line

### Risk register & EMV reserve — 10 points (core)

Full marks: EMV computed per risk and summed; top risk named with owner and trigger; brief states EMV is an expected value, not a worst case

Common deductions: Reserve presented as a guaranteed budget; probabilities or impacts missing; no owner for the top risk

### RACI, escalation & retrospective governance — 15 points (core)

Full marks: Exactly one Accountable per deliverable; Amber update states delay, critical-path impact and two costed options; retro experiment blameless, owned, measurable next sprint

Common deductions: Two Accountable owners on one decision; escalation with no options; retro action with no owner or measure

### Reconciliation & internal consistency — 10 points

Full marks: Deferred scope excluded from forecast; PERT values feed tracks; slack and EMV totals tie out; mismatches named

Common deductions: Forecast includes cut scope; brief dates contradict the sprint maths; totals that don't sum

### Brief communication — 10 points

Full marks: 300–500 words, plain language, uncertainty stated honestly, targets labelled as targets, no invented outcomes

Common deductions: "Guaranteed" launch dates; jargon without a decision; claims the playbook doesn't support

## Graded sample (SAMPLE)

Sample total: **82/100 — Pass (SAMPLE, not a real student)**

The sample playbook charters an onboarding-portal v1 against a measurable KPI (onboarding completion 42% → 60% target, labelled as a target), fences native mobile apps and live chat out of scope (as in Lesson 1), and slices the epic into 1–3 day WBS items including QA. PERT is worked correctly — API integration O4/M7/P16 → expected 8.0 days, σ2.0; data migration O3/M5/P13 → 6.0, σ1.7; checkout UI O2/M4/P6 → 4.0, σ0.7. Tracks: A (API 8 + webhook 5 + QA/release 4 = 17 days, critical), B (UI 4 + content 6 + help centre 3 = 13), C (migration 6 + training 3 = 9). Velocity history [18, 22, 20, 24] averages 21 points/sprint; 84 remaining points → 4 sprints. RICE ranks onboarding checklist (2000×2×0.8/2 = 1600) above password-reset fix (1200×1×0.9/1 = 1080), reporting export (600×1×0.7/4 = 105) and enterprise widget (40×3×0.5/12 = 5.0), with the widget deferred. Risk EMVs: payment-provider delay 0.30×$20,000 = $6,000; compliance review 0.25×$16,000 = $4,000; key developer unavailable 0.20×$15,000 = $3,000; reserve $13,000. Weaknesses: Track B slack is stated as 5 days (it is 17 − 13 = 4); the 84-point forecast still includes the deferred widget's 13 points, so committed scope is really 71 points (still 4 sprints, but the buffer is misstated); RICE reach has no time period; the go/no-go decision has two Accountable owners; and the brief calls the launch date "guaranteed".

- Charter, WBS & testable stories: 13/15 — KPI, scope fence and 1–3 day slices are clean; both stories are testable. −2: cadence choice asserted ("we use Scrum") without the Lesson 2 uncertainty justification.
- PERT estimation & critical path: 16/20 — All three PERT calculations and the critical track are correct. −4: Track B slack stated as 5 days instead of 4, and the 17-day critical path is never related to the sprint forecast.
- Velocity forecast & RICE backlog: 17/20 — Average velocity and round-up are right; RICE arithmetic and ranking are right. −3: reach period unstated (per month? per quarter?), and effort in person-weeks is conflated with story points in the forecast note.
- Risk register & EMV reserve: 8/10 — EMVs sum correctly to a $13,000 reserve; top risk named. −2: no owner/trigger on the top risk, and the reserve is presented as the budget ask without noting the $51,000 worst case it does not cover.
- RACI, escalation & retrospective: 12/15 — Amber update offers two genuine options; retro experiment is measurable. −3: go/no-go has two Accountable owners (PM and VP) — the exact failure Lesson 10 warns against; retro experiment has no named owner.
- Reconciliation & internal consistency: 8/10 — EMV and RICE totals tie out. −2: forecast includes 13 deferred points and the slack slip survives into the brief — the self-check didn't catch either.
- Brief communication: 8/10 — Clear, specific, targets labelled. −2: "guaranteed launch date" overclaims a forecast built on σ2.0-day estimates.
