# ai-for-business-leaders — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Charter pack: workflow audit + worked ROI/routing/pilot calculators + prompt templates + governance policy

## Submission checklist

1. Workflow audit & pilot selection table — at least 6 workflows from the scenario pack, each classified deterministic-code vs GenAI vs buy/RAG/fine-tune (Lessons 1, 5), scored on weekly volume × minutes saved and verification cost (Lesson 2), with the Phase-1 pilot chosen and the rejected high-risk option named with its blast radius.
2. Worked calculator sheet — the Lesson 4 ROI calculation (netMonthlySavings, paybackMonths, approve only if net > 0 and payback ≤ 6 months), the Lesson 7 model-tier selection (cheapest model meeting stated accuracy/latency bounds, or null if none qualify), and the Lesson 10 pilot-health gate (adoptionPct, SCALE / FIX_QUALITY / COACH_ADOPTION at ≥60% adoption and ≤5% defects) — each showing inputs, formula, and result, not just the answer.
3. Two prompt templates — the Lesson 3 executive briefing prompt ({{notes}}, JSON output, refusal on missing metrics) and the Lesson 6 support-triage prompt ({{ticket}}, JSON escalation flags, refusal of unauthorised refunds/legal promises), adapted to the chosen pilot.
4. Governance policy (one page) — red/yellow/green data tiers, zero-retention endpoint rule, PII redaction step before any external prompt (Lesson 8), RAG citation requirement and hallucination verification gate with a named human sign-off role (Lessons 5, 9), and escalation triggers (Lesson 6).
5. Pilot & training plan — pilot cohort, adoption/defect telemetry cadence, the scale/fix/coach decision rule, and the Lesson 11 enablement plan (workflow workshops, template library, AI champions) with dates or week numbers.
6. Charter brief (300–500 words): the recommendation, what was deliberately *not* automated and why, and the biggest remaining risk. (This keeps the current brief prompt — it is a good prompt — as the cover note, not the whole submission.)
7. Reconciliation / self-check: one number traced end-to-end (e.g. hours saved in the audit table → gross savings → net savings → payback months), with any scenario-pack figure the learner changed or excluded named and explained.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: “Meridian Advisory” (fictional)

Meridian Advisory is an invented 140-person B2B professional-services firm. Planning conventions: 1 month = 4 weeks for savings maths; “minutes saved” is net of the human verification time in the same row; loaded hourly rates include overhead. Refund authority limit for support staff: **$100** — anything above, and any legal threat, must escalate to the Support Lead within 1 business hour.

### Workflow audit inputs (audit at least 6; classify each)

| # | Workflow | Volume /week | Minutes saved per item (net) | Verification minutes per item | Loaded rate $/hour | Data involved | Notes |
|---|---|---:|---:|---:|---:|---|---|
| W1 | RFP/proposal first drafts (internal, account-lead reviewed) | 10 | 90 | 20 | 45 | Past proposals, client names | Slow to draft, fast to verify; never sent unreviewed |
| W2 | Payroll tax calculation | 2 | 60 | 30 | 55 | Salaries, tax IDs | Exact arithmetic; errors create legal liability |
| W3 | Autonomous contract signing/sending | 6 | 45 | 5 | 70 | Signed contracts, pricing | No human review in the proposal as pitched |
| W4 | Meeting summaries from transcripts | 30 | 25 | 8 | 45 | Internal discussion, client names | Internal distribution only |
| W5 | Support-ticket triage (label + priority) | 400 | 4 | 1 | 35 | Ticket text, account IDs | Human sends every reply |
| W6 | Policy/document Q&A for staff | 120 | 10 | 3 | 45 | Internal policy docs, updated monthly | Answers must cite the source document |
| W7 | Invoice data extraction into finance system | 200 | 6 | 2 | 40 | Supplier bank details, amounts | Amounts must match the invoice exactly |
| W8 | Executive briefing from weekly notes | 5 | 70 | 15 | 70 | Revenue and pipeline metrics | Metrics sometimes missing from notes |

### ROI inputs for the Phase-1 pilot candidate (W1)

Setup/integration cost **$8,400** one-off; licence **$600/month**; hours saved must be derived from the W1 row above (volume × minutes saved × 4 weeks), valued at the W1 loaded rate. Apply the course rule: approve only if net monthly savings > 0 **and** payback ≤ 6 months. Include a sensitivity line (e.g. only half the saved hours convert to useful work).

### Model candidates for support-ticket triage (W5)

Requirement: accuracy **≥ 90%** and latency **≤ 800 ms**; choose the cheapest candidate meeting **both** bounds, or return null and name the failed bound.

| Candidate (fictional) | Accuracy | Latency | Cost per 1,000 tickets |
|---|---:|---:|---:|
| Model A “Swift” | 88% | 420 ms | $2 |
| Model B “Steady” | 92% | 650 ms | $5 |
| Model C “Flagship” | 95% | 900 ms | $12 |
| Model D “Balanced” | 91% | 780 ms | $7 |

### Pilot telemetry and governance inputs

Pilot cohort: 120 invited staff; at the week-6 gate, 84 are active weekly users and the sampled defect rate is 4%. Apply the ≥60% adoption / ≤5% defects gate. Document facts: internal policy documents change monthly and staff answers require citations; client contracts and payroll records must never leave approved systems; public marketing copy is already published. Roles you may name as owners: Head of Operations (charter sponsor), Support Lead, Data Protection Officer, Account Leads, AI Champions (one per department). Prompt-template inputs: executive briefing uses `{{notes}}`; support triage uses `{{ticket}}`; both must demand JSON and refuse/escalate on missing metrics, refunds over $100, or legal threats.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Task fit & workflow audit, ROI payback & model routing maths, Prompt templates & human-in-the-loop guardrails, Data governance: RAG, PII & citation gates.

## Rubric (published before you start)

### Task fit & workflow audit — 20 points (core)

Full marks: ≥6 workflows classified deterministic vs GenAI with a reason tied to exactness/variance; each scored with volume × minutes and verification cost from scenario inputs; Phase-1 pilot is internal, human-reviewed, "slow to draft, fast to verify"; a rejected option's blast radius is stated

Common deductions: Payroll/tax-style exact maths assigned to an LLM; scores with no inputs shown; autonomous external sending as Phase 1; audit lists tools, not workflows

### ROI payback & model routing maths — 20 points (core)

Full marks: ROI sheet shows inputs, subtracts licence cost, payback rounded to 1 decimal, approval follows the ≤6-month rule even when the answer is "no"; model choice is the cheapest candidate meeting stated accuracy *and* latency bounds (or null with the failed bound named)

Common deductions: Gross savings presented as net; payback asserted without setup cost; flagship model chosen for a classification task with no SLA reasoning; approval claimed when payback > 6

### Prompt templates & human-in-the-loop guardrails — 20 points (core)

Full marks: Both templates use their {{variable}} cleanly, demand JSON, and refuse/escalate on missing evidence, refunds over the stated limit, or legal threats; a human approves anything customer-facing

Common deductions: Vague "write a good summary" prompt; no refusal boundary; template lets the model promise refunds; no human review step before sending

### Data governance: RAG, PII & citation gates — 15 points (core)

Full marks: Buy/RAG/fine-tune choice justified by document freshness and citation needs; red/yellow/green tiers with examples from the scenario; zero-retention rule + PII redaction step before external prompts; every numeric claim in client/executive output passes a primary-source check with a named sign-off role

Common deductions: Fine-tuning proposed for monthly-updated documents; "staff must be careful with PII" with no redaction step or approved workspace; citation gate with no owner; policy bans everything and provisions nothing

### Pilot telemetry & training enablement — 15 points

Full marks: Pilot gate computed from stated active/invited users and defect rate, decision (SCALE/FIX_QUALITY/COACH_ADOPTION) follows the ≥60% / ≤5% rule; training plan has workshops on real workflows, a shared template library, named champion roles and week numbers

Common deductions: "Roll out to everyone" with no adoption/defect gate; scaling recommended at <60% adoption or >5% defects; generic "AI awareness" training with no hands-on workflow practice

### Charter brief communication — 10 points

Full marks: 300–500 words, plain language, recommendation first, each claim traceable to the pack's tables; no invented outcomes, savings, or company results

Common deductions: Hype ("transform the business with AI") with no numbers; claims the tables don't support; over/under length

## Graded sample (SAMPLE)

Sample total: **82/100 — Pass (SAMPLE, not a real student)**

The sample audits six workflows from the scenario pack and correctly keeps payroll tax calculation in deterministic code while selecting an internal, account-lead-reviewed RFP/proposal first-draft copilot as the Phase-1 pilot; autonomous contract signing is rejected with its blast radius named. The ROI sheet shows 60 hours saved/month × $45/hour = $2,700 gross, minus a $600 monthly licence = $2,100 net, against $8,400 setup → payback 4.0 months, approved under the ≤6-month rule. The model scorecard picks the cheapest candidate meeting ≥90% accuracy and ≤800 ms latency for ticket triage. Both prompt templates use their variables, demand JSON, and refuse missing metrics / unauthorised refunds. Weaknesses: one audited workflow ("meeting summaries") is scored with no volume figure from the pack; the $45/hour rate is used with no sensitivity check (what if only half the saved hours convert?); the PII redaction step is specified but no role owns it; the citation gate requires primary sources but sets no sampling rate for routine internal briefs; training champions are named by role but the workshop schedule has no week numbers. The brief (438 words) reconciles audit hours → net savings → payback correctly but claims the charter "eliminates hallucination risk", which its own citation gate contradicts.

- Task fit & workflow audit: 17/20 — Deterministic/GenAI split is right and the pilot is properly contained. −3: "meeting summaries" is scored without a volume input, so its rank in the table is unsupported.
- ROI payback & model routing maths: 16/20 — Net savings and 4.0-month payback are computed correctly and approval follows the rule; model routing respects both SLA bounds. −4: no sensitivity check on the hours-saved or hourly-rate assumption — one "half the hours" line would show whether approval survives.
- Prompt templates & guardrails: 17/20 — Both templates are structured, JSON-bound, and refuse correctly. −3: the triage template escalates refunds over $100 but doesn't say who receives the escalation or within what time.
- Data governance: RAG, PII & citation gates: 12/15 — RAG chosen for monthly-updated policy docs with citations; data tiers have scenario examples. −3: PII redaction has no named owner, and the citation gate has no sampling rate, so neither is auditable as written.
- Pilot telemetry & training enablement: 12/15 — Pilot gate computed honestly (84 of 120 invited active = 70% adoption, 4% defect rate → SCALE). −3: workshops and champions are described but not scheduled — no week numbers, so the plan can't be tracked.
- Charter brief communication: 8/10 — Recommendation-first and traceable to the tables. −2: "eliminates hallucination risk" overclaims what a citation gate does; it reduces and catches, it does not eliminate.
