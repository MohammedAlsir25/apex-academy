// Capstone rubric system (SOP 03): published before learners start, observable
// criteria, pass >=80/100 AND >=half marks in each core criterion.
// Sample breakdowns are SAMPLE/DEMO work written by Apex Academy — not real
// students and not real outcomes. Source: curriculum rubric drafts approved
// for rollout 2026-12-16 (five no-quiz capstones first).

export interface CapstoneCriterion {
  name: string;
  weight: number;
  core: boolean;
  fullMarks: string;
  deductions: string;
}

export interface CapstoneSampleScore {
  criterion: string;
  earned: number;
  max: number;
  comment: string;
}

export interface CapstoneRubric {
  courseId: string;
  artefactType: string;
  submission: string[];
  criteria: CapstoneCriterion[];
  sample: { total: number; summary: string; breakdown: CapstoneSampleScore[] };
  scenarioPack: string;
}

export const CAPSTONE_RUBRICS: Record<string, CapstoneRubric> = {
  "ai-for-business-leaders": {
    "courseId": "ai-for-business-leaders",
    "artefactType": "Charter pack: workflow audit + worked ROI/routing/pilot calculators + prompt templates + governance policy",
    "submission": [
      "Workflow audit & pilot selection table — at least 6 workflows from the scenario pack, each classified deterministic-code vs GenAI vs buy/RAG/fine-tune (Lessons 1, 5), scored on weekly volume × minutes saved and verification cost (Lesson 2), with the Phase-1 pilot chosen and the rejected high-risk option named with its blast radius.",
      "Worked calculator sheet — the Lesson 4 ROI calculation (netMonthlySavings, paybackMonths, approve only if net > 0 and payback ≤ 6 months), the Lesson 7 model-tier selection (cheapest model meeting stated accuracy/latency bounds, or null if none qualify), and the Lesson 10 pilot-health gate (adoptionPct, SCALE / FIX_QUALITY / COACH_ADOPTION at ≥60% adoption and ≤5% defects) — each showing inputs, formula, and result, not just the answer.",
      "Two prompt templates — the Lesson 3 executive briefing prompt ({{notes}}, JSON output, refusal on missing metrics) and the Lesson 6 support-triage prompt ({{ticket}}, JSON escalation flags, refusal of unauthorised refunds/legal promises), adapted to the chosen pilot.",
      "Governance policy (one page) — red/yellow/green data tiers, zero-retention endpoint rule, PII redaction step before any external prompt (Lesson 8), RAG citation requirement and hallucination verification gate with a named human sign-off role (Lessons 5, 9), and escalation triggers (Lesson 6).",
      "Pilot & training plan — pilot cohort, adoption/defect telemetry cadence, the scale/fix/coach decision rule, and the Lesson 11 enablement plan (workflow workshops, template library, AI champions) with dates or week numbers.",
      "Charter brief (300–500 words): the recommendation, what was deliberately *not* automated and why, and the biggest remaining risk. (This keeps the current brief prompt — it is a good prompt — as the cover note, not the whole submission.)",
      "Reconciliation / self-check: one number traced end-to-end (e.g. hours saved in the audit table → gross savings → net savings → payback months), with any scenario-pack figure the learner changed or excluded named and explained."
    ],
    "criteria": [
      {
        "name": "Task fit & workflow audit",
        "weight": 20,
        "core": true,
        "fullMarks": "≥6 workflows classified deterministic vs GenAI with a reason tied to exactness/variance; each scored with volume × minutes and verification cost from scenario inputs; Phase-1 pilot is internal, human-reviewed, \"slow to draft, fast to verify\"; a rejected option's blast radius is stated",
        "deductions": "Payroll/tax-style exact maths assigned to an LLM; scores with no inputs shown; autonomous external sending as Phase 1; audit lists tools, not workflows"
      },
      {
        "name": "ROI payback & model routing maths",
        "weight": 20,
        "core": true,
        "fullMarks": "ROI sheet shows inputs, subtracts licence cost, payback rounded to 1 decimal, approval follows the ≤6-month rule even when the answer is \"no\"; model choice is the cheapest candidate meeting stated accuracy *and* latency bounds (or null with the failed bound named)",
        "deductions": "Gross savings presented as net; payback asserted without setup cost; flagship model chosen for a classification task with no SLA reasoning; approval claimed when payback > 6"
      },
      {
        "name": "Prompt templates & human-in-the-loop guardrails",
        "weight": 20,
        "core": true,
        "fullMarks": "Both templates use their {{variable}} cleanly, demand JSON, and refuse/escalate on missing evidence, refunds over the stated limit, or legal threats; a human approves anything customer-facing",
        "deductions": "Vague \"write a good summary\" prompt; no refusal boundary; template lets the model promise refunds; no human review step before sending"
      },
      {
        "name": "Data governance: RAG, PII & citation gates",
        "weight": 15,
        "core": true,
        "fullMarks": "Buy/RAG/fine-tune choice justified by document freshness and citation needs; red/yellow/green tiers with examples from the scenario; zero-retention rule + PII redaction step before external prompts; every numeric claim in client/executive output passes a primary-source check with a named sign-off role",
        "deductions": "Fine-tuning proposed for monthly-updated documents; \"staff must be careful with PII\" with no redaction step or approved workspace; citation gate with no owner; policy bans everything and provisions nothing"
      },
      {
        "name": "Pilot telemetry & training enablement",
        "weight": 15,
        "core": false,
        "fullMarks": "Pilot gate computed from stated active/invited users and defect rate, decision (SCALE/FIX_QUALITY/COACH_ADOPTION) follows the ≥60% / ≤5% rule; training plan has workshops on real workflows, a shared template library, named champion roles and week numbers",
        "deductions": "\"Roll out to everyone\" with no adoption/defect gate; scaling recommended at <60% adoption or >5% defects; generic \"AI awareness\" training with no hands-on workflow practice"
      },
      {
        "name": "Charter brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, recommendation first, each claim traceable to the pack's tables; no invented outcomes, savings, or company results",
        "deductions": "Hype (\"transform the business with AI\") with no numbers; claims the tables don't support; over/under length"
      }
    ],
    "sample": {
      "total": 82,
      "summary": "The sample audits six workflows from the scenario pack and correctly keeps payroll tax calculation in deterministic code while selecting an internal, account-lead-reviewed RFP/proposal first-draft copilot as the Phase-1 pilot; autonomous contract signing is rejected with its blast radius named. The ROI sheet shows 60 hours saved/month × $45/hour = $2,700 gross, minus a $600 monthly licence = $2,100 net, against $8,400 setup → payback 4.0 months, approved under the ≤6-month rule. The model scorecard picks the cheapest candidate meeting ≥90% accuracy and ≤800 ms latency for ticket triage. Both prompt templates use their variables, demand JSON, and refuse missing metrics / unauthorised refunds. Weaknesses: one audited workflow (\"meeting summaries\") is scored with no volume figure from the pack; the $45/hour rate is used with no sensitivity check (what if only half the saved hours convert?); the PII redaction step is specified but no role owns it; the citation gate requires primary sources but sets no sampling rate for routine internal briefs; training champions are named by role but the workshop schedule has no week numbers. The brief (438 words) reconciles audit hours → net savings → payback correctly but claims the charter \"eliminates hallucination risk\", which its own citation gate contradicts.",
      "breakdown": [
        {
          "criterion": "Task fit & workflow audit",
          "earned": 17,
          "max": 20,
          "comment": "Deterministic/GenAI split is right and the pilot is properly contained. −3: \"meeting summaries\" is scored without a volume input, so its rank in the table is unsupported."
        },
        {
          "criterion": "ROI payback & model routing maths",
          "earned": 16,
          "max": 20,
          "comment": "Net savings and 4.0-month payback are computed correctly and approval follows the rule; model routing respects both SLA bounds. −4: no sensitivity check on the hours-saved or hourly-rate assumption — one \"half the hours\" line would show whether approval survives."
        },
        {
          "criterion": "Prompt templates & guardrails",
          "earned": 17,
          "max": 20,
          "comment": "Both templates are structured, JSON-bound, and refuse correctly. −3: the triage template escalates refunds over $100 but doesn't say who receives the escalation or within what time."
        },
        {
          "criterion": "Data governance: RAG, PII & citation gates",
          "earned": 12,
          "max": 15,
          "comment": "RAG chosen for monthly-updated policy docs with citations; data tiers have scenario examples. −3: PII redaction has no named owner, and the citation gate has no sampling rate, so neither is auditable as written."
        },
        {
          "criterion": "Pilot telemetry & training enablement",
          "earned": 12,
          "max": 15,
          "comment": "Pilot gate computed honestly (84 of 120 invited active = 70% adoption, 4% defect rate → SCALE). −3: workshops and champions are described but not scheduled — no week numbers, so the plan can't be tracked."
        },
        {
          "criterion": "Charter brief communication",
          "earned": 8,
          "max": 10,
          "comment": "Recommendation-first and traceable to the tables. −2: \"eliminates hallucination risk\" overclaims what a citation gate does; it reduces and catches, it does not eliminate."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/ai-for-business-leaders.md"
  },
  "excel-financial-modeling": {
    "courseId": "excel-financial-modeling",
    "artefactType": "Live-formula model workbook + balance/cash check rows",
    "submission": [
      "Model workbook (spreadsheet file with live formulas, not pasted values), built from the supplied starter workbook and input pack (see §5 flag):",
      "Executive brief (300–500 words): what the model says, the two or three decisions it supports (pricing, spend, investment), and what would change the conclusion. No invented outcomes.",
      "Reconciliation / self-check: Balance Sheet check row = 0 and cash check (Balance Sheet cash − Cash Flow ending cash) = 0, both visible in the workbook; SQL pivot regional revenue total tied to the workbook's revenue figure for the same quarter, with any difference explained."
    ],
    "criteria": [
      {
        "name": "Model structure & formula integrity",
        "weight": 20,
        "core": true,
        "fullMarks": "All drivers on the Assumptions tab (blue); formulas reference assumption cells, zero hardcoded constants inside formula cells; changing one assumption flows through ARR, LTV and scenarios; labels/units on every output",
        "deductions": "Magic numbers buried in formulas (*1.15, -3200); pasted values where formulas belong; assumptions scattered across tabs"
      },
      {
        "name": "Margin, pricing, SUMIFS & SQL controls",
        "weight": 20,
        "core": true,
        "fullMarks": "Gross Margin % zero-guarded (no #DIV/0! at zero revenue); tier thresholds evaluated highest-first; SUMIFS variance flags correct sign (positive = under budget); SQL filters quarter before GROUP BY, sorts regions by contribution",
        "deductions": "Unguarded division; variance sign flipped; pivot aggregates all quarters then filters; SELECT *"
      },
      {
        "name": "SaaS unit economics, ARR & runway",
        "weight": 20,
        "core": true,
        "fullMarks": "ARR compounds monthly then annualises (ending MRR × 12); LTV weighted by gross margin, not raw ARPU; LTV:CAC and payback shown with the ≥3× / months interpretation; runway handles netBurn ≤ 0 and flags <6 months",
        "deductions": "LTV from unweighted revenue; ARR = starting MRR × 12 with growth applied once; runway divides by zero/negative burn"
      },
      {
        "name": "3-statement linkage, NPV & scenarios",
        "weight": 20,
        "core": true,
        "fullMarks": "Cash bridge adds back depreciation and subtracts ΔAR with correct signs; Ending Cash lands on the Balance Sheet; NPV discounts each year by (1+r)^t, subtracts Year-0 outlay, invest call follows NPV > 0; Bear/Base/Best use stated growth/churn drivers with spread",
        "deductions": "ΔAR added instead of subtracted; NPV undiscounted or outlay double-counted; scenarios are ±% of the answer with no driver logic"
      },
      {
        "name": "Reconciliation & checks",
        "weight": 10,
        "core": false,
        "fullMarks": "Balance check = 0 and cash check = 0, both as live formulas; SQL regional total tied to workbook revenue; any residual named and explained, not plugged",
        "deductions": "Check rows absent, hardcoded 0, or non-zero and uncommented; pivot total that doesn't tie to the model"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, each claim traceable to a workbook cell; downside case addressed; no \"board-ready\" overclaim beyond what the simplified statements show",
        "deductions": "Claims the workbook doesn't support; growth story with no margin/cash side; over/under length"
      }
    ],
    "sample": {
      "total": 81,
      "summary": "The sample workbook puts drivers on a blue Assumptions tab: starting MRR $40,000 growing 4%/month for 12 months (ending MRR $64,041, ARR $768,492), ARPU $80 at 75% gross margin, 2.5% monthly churn, CAC $700 — giving margin-weighted LTV $2,400, LTV:CAC 3.4× and 11.7-month payback. Cash $480,000 against $55,000 net burn gives 8.7 months runway. The cash bridge follows the Lesson 8 pattern (Net Income $50,000 + Depreciation $10,000 − ΔAR $35,000 = $25,000 operating cash flow) and the balance check reads 0. Weaknesses: the NPV formula hardcodes the 12% discount rate instead of referencing Assumptions; the scenario matrix applies churn to ARR that is already net of churn, double-counting downside; the SQL pivot total ties to workbook revenue only after a $1,200 rounding residual the brief never mentions; and the brief calls the model \"board-ready\" although the Balance Sheet is the simplified Lesson 8 version with no equity roll-forward.",
      "breakdown": [
        {
          "criterion": "Model structure & formula integrity",
          "earned": 16,
          "max": 20,
          "comment": "Assumptions separated and colour-coded; changing growth flows through ARR and scenarios. −4: discount rate 0.12 buried in the NPV formula and a *12 annualisation typed as a constant in two places — exactly the Lesson 11 failure mode."
        },
        {
          "criterion": "Margin, pricing, SUMIFS & SQL controls",
          "earned": 17,
          "max": 20,
          "comment": "Margin zero-guarded, tiers highest-first, variance signs correct, SQL filters quarter before grouping. −3: SUMIFS table has no total row, so department actuals can't be tied to the P&L expense line without re-adding by hand."
        },
        {
          "criterion": "SaaS unit economics, ARR & runway",
          "earned": 16,
          "max": 20,
          "comment": "Compounding, margin-weighted LTV ($2,400), 3.4× LTV:CAC, 11.7-month payback and 8.7-month runway all correct. −4: runway uses today's net burn for all 8.7 months while the same workbook forecasts revenue growth — the two tabs contradict each other and the brief doesn't notice."
        },
        {
          "criterion": "3-statement linkage, NPV & scenarios",
          "earned": 14,
          "max": 20,
          "comment": "Cash bridge signs correct and Ending Cash lands on the Balance Sheet; NPV timing and invest call correct. −6: scenarios subtract churn from already-net ARR (Bear case understated), and there is no retained-earnings/equity roll-forward, so the Balance Sheet balances only because equity is a plug."
        },
        {
          "criterion": "Reconciliation & checks",
          "earned": 9,
          "max": 10,
          "comment": "Balance and cash checks are live formulas reading 0. −1: $1,200 SQL-vs-workbook revenue residual left unexplained."
        },
        {
          "criterion": "Brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Clear, specific, downside addressed. −1: \"board-ready\" overclaims a simplified 3-statement linkage."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/excel-financial-modeling.md"
  },
  "agile-project-management": {
    "courseId": "agile-project-management",
    "artefactType": "Delivery playbook: charter/WBS, PERT + critical path, velocity + RICE backlog, EMV risk register",
    "submission": [
      "Delivery playbook (the artefact), containing:",
      "Delivery brief (300–500 words): what will launch, when the forecast says it lands and with what uncertainty, what was cut and why, and what the reserve does and does not cover. Planning targets must be labelled as targets, not results.",
      "Reconciliation check: the numbers tie out — deferred RICE items are excluded from the remaining-points forecast; PERT expected values (not most-likely values) feed the critical-path tracks; track slack sums back to projectDays − track total; EMV line items sum to the stated reserve. Any mismatch is named and explained, not hidden."
    ],
    "criteria": [
      {
        "name": "Charter, WBS & testable stories",
        "weight": 15,
        "core": true,
        "fullMarks": "Measurable KPI with baseline/target; explicit out-of-scope fence; cadence justified; WBS slices 1–3 days incl. QA; two stories with Given/When/Then criteria and a Definition of Done",
        "deductions": "Vague KPI (\"improve onboarding\"); no out-of-scope list; multi-week monolith tasks; stories with no testable criteria"
      },
      {
        "name": "PERT estimation & critical path",
        "weight": 20,
        "core": true,
        "fullMarks": "PERT formula applied correctly with standard deviations; tracks summed from expected values; critical track identified; slack correct for every track",
        "deductions": "Most-likely value used as the estimate; slack arithmetic slips; critical path asserted without track totals"
      },
      {
        "name": "Velocity forecast & RICE backlog",
        "weight": 20,
        "core": true,
        "fullMarks": "Average velocity from supplied history; sprints rounded up; every RICE input shown and ranking correct; cut line named with deferred items listed",
        "deductions": "Forecast rounded down or to nearest; RICE scores with hidden inputs; ranking that contradicts the scores; no cut line"
      },
      {
        "name": "Risk register & EMV reserve",
        "weight": 10,
        "core": true,
        "fullMarks": "EMV computed per risk and summed; top risk named with owner and trigger; brief states EMV is an expected value, not a worst case",
        "deductions": "Reserve presented as a guaranteed budget; probabilities or impacts missing; no owner for the top risk"
      },
      {
        "name": "RACI, escalation & retrospective governance",
        "weight": 15,
        "core": true,
        "fullMarks": "Exactly one Accountable per deliverable; Amber update states delay, critical-path impact and two costed options; retro experiment blameless, owned, measurable next sprint",
        "deductions": "Two Accountable owners on one decision; escalation with no options; retro action with no owner or measure"
      },
      {
        "name": "Reconciliation & internal consistency",
        "weight": 10,
        "core": false,
        "fullMarks": "Deferred scope excluded from forecast; PERT values feed tracks; slack and EMV totals tie out; mismatches named",
        "deductions": "Forecast includes cut scope; brief dates contradict the sprint maths; totals that don't sum"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, uncertainty stated honestly, targets labelled as targets, no invented outcomes",
        "deductions": "\"Guaranteed\" launch dates; jargon without a decision; claims the playbook doesn't support"
      }
    ],
    "sample": {
      "total": 82,
      "summary": "The sample playbook charters an onboarding-portal v1 against a measurable KPI (onboarding completion 42% → 60% target, labelled as a target), fences native mobile apps and live chat out of scope (as in Lesson 1), and slices the epic into 1–3 day WBS items including QA. PERT is worked correctly — API integration O4/M7/P16 → expected 8.0 days, σ2.0; data migration O3/M5/P13 → 6.0, σ1.7; checkout UI O2/M4/P6 → 4.0, σ0.7. Tracks: A (API 8 + webhook 5 + QA/release 4 = 17 days, critical), B (UI 4 + content 6 + help centre 3 = 13), C (migration 6 + training 3 = 9). Velocity history [18, 22, 20, 24] averages 21 points/sprint; 84 remaining points → 4 sprints. RICE ranks onboarding checklist (2000×2×0.8/2 = 1600) above password-reset fix (1200×1×0.9/1 = 1080), reporting export (600×1×0.7/4 = 105) and enterprise widget (40×3×0.5/12 = 5.0), with the widget deferred. Risk EMVs: payment-provider delay 0.30×$20,000 = $6,000; compliance review 0.25×$16,000 = $4,000; key developer unavailable 0.20×$15,000 = $3,000; reserve $13,000. Weaknesses: Track B slack is stated as 5 days (it is 17 − 13 = 4); the 84-point forecast still includes the deferred widget's 13 points, so committed scope is really 71 points (still 4 sprints, but the buffer is misstated); RICE reach has no time period; the go/no-go decision has two Accountable owners; and the brief calls the launch date \"guaranteed\".",
      "breakdown": [
        {
          "criterion": "Charter, WBS & testable stories",
          "earned": 13,
          "max": 15,
          "comment": "KPI, scope fence and 1–3 day slices are clean; both stories are testable. −2: cadence choice asserted (\"we use Scrum\") without the Lesson 2 uncertainty justification."
        },
        {
          "criterion": "PERT estimation & critical path",
          "earned": 16,
          "max": 20,
          "comment": "All three PERT calculations and the critical track are correct. −4: Track B slack stated as 5 days instead of 4, and the 17-day critical path is never related to the sprint forecast."
        },
        {
          "criterion": "Velocity forecast & RICE backlog",
          "earned": 17,
          "max": 20,
          "comment": "Average velocity and round-up are right; RICE arithmetic and ranking are right. −3: reach period unstated (per month? per quarter?), and effort in person-weeks is conflated with story points in the forecast note."
        },
        {
          "criterion": "Risk register & EMV reserve",
          "earned": 8,
          "max": 10,
          "comment": "EMVs sum correctly to a $13,000 reserve; top risk named. −2: no owner/trigger on the top risk, and the reserve is presented as the budget ask without noting the $51,000 worst case it does not cover."
        },
        {
          "criterion": "RACI, escalation & retrospective",
          "earned": 12,
          "max": 15,
          "comment": "Amber update offers two genuine options; retro experiment is measurable. −3: go/no-go has two Accountable owners (PM and VP) — the exact failure Lesson 10 warns against; retro experiment has no named owner."
        },
        {
          "criterion": "Reconciliation & internal consistency",
          "earned": 8,
          "max": 10,
          "comment": "EMV and RICE totals tie out. −2: forecast includes 13 deferred points and the slack slip survives into the brief — the self-check didn't catch either."
        },
        {
          "criterion": "Brief communication",
          "earned": 8,
          "max": 10,
          "comment": "Clear, specific, targets labelled. −2: \"guaranteed launch date\" overclaims a forecast built on σ2.0-day estimates."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/agile-project-management.md"
  },
  "fullstack-web-typescript": {
    "courseId": "fullstack-web-typescript",
    "artefactType": "Runnable code pack + API contract + test-evidence table",
    "submission": [
      "Code pack — one runnable JavaScript/TypeScript module (or small set of files) assembling the functions built across the course, adapted to one coherent task-and-billing app:",
      "API contract table (Lesson 4): each endpoint with verb, resource URL, success status (e.g. 201 Created), and error mapping (400/422 validation, 401 vs 403, 409 conflict, 429 rate-limited) — consistent with what the code actually returns.",
      "Caching & rollback note (Lesson 11, half a page): Cache-Control choice for authenticated vs public responses, and the optimistic-update snapshot/rollback sequence when PATCH /api/tasks/:id fails.",
      "Architecture brief (300–500 words): how state, API boundary, SQL model, and failure modes fit together, and the weakest point of the learner's own design. (This keeps the current brief prompt as the cover note, not the whole submission.)",
      "Reconciliation / self-check: a test-evidence table of at least 12 checks the learner actually ran (input → expected → actual), which must include: blank-title rejection, original state unmutated after toggle, pageSize clamped at 50, float amountCents rejected, cross-tenant access returns 403, the (maxRequests+1)th call in the window is blocked, and the same webhook eventId delivered twice credits once. One number must reconcile across the pack (e.g. meta.totalItems equals the filtered task count; webhook credits sum to the sum of unique events)."
    ],
    "criteria": [
      {
        "name": "Immutable state, filtering & pagination",
        "weight": 15,
        "core": true,
        "fullMarks": "Models normalised (trimmed title, defaulted priority, blank title rejected); toggle returns a new array/object and the test table proves the input is unmutated; filter + search compose case-insensitively; sort is deterministic including ties; pagination clamps page ≥1 and pageSize ≤50 with correct totalPages/hasNext",
        "deductions": "In-place mutation; search breaks on empty string; equal-priority order changes between runs; pageSize 500 honoured"
      },
      {
        "name": "REST contract & runtime validation",
        "weight": 20,
        "core": true,
        "fullMarks": "Plural resource URLs with correct verbs; 201 on create, 400/422 on invalid input (never 200 with an error body), 401/403 distinguished; validator rejects float/negative amountCents, unsupported currency, and malformed email with field-level errors; contract table matches code behaviour",
        "deductions": "GET /api/createInvoice; validation only in TypeScript types (erased at runtime); money handled as float dollars; contract promises statuses the code never returns"
      },
      {
        "name": "SQL relational query",
        "weight": 10,
        "core": false,
        "fullMarks": "Explicit columns, correct join key, status = 'active' filter, deterministic ORDER BY; query returns one row per account-subscription pair with no fan-out duplication",
        "deductions": "SELECT *; missing status filter returns cancelled trials; unstable ordering"
      },
      {
        "name": "Authorization, rate limiting & webhook idempotency",
        "weight": 25,
        "core": true,
        "fullMarks": "Unauthenticated → 401, cross-tenant → 403, owner/admin → 200, proven in test table; limiter prunes timestamps outside the sliding window and blocks at the limit with accurate remaining; duplicate eventId returns DUPLICATE_SKIPPED and credits exactly once, ledger updated immutably",
        "deductions": "Ownership check missing (IDOR); fixed-window counter that resets early; webhook credits on every retry; limiter counts expired timestamps"
      },
      {
        "name": "Caching boundaries & optimistic rollback",
        "weight": 10,
        "core": false,
        "fullMarks": "Authenticated responses private, no-store, public assets cacheable, and the note says why they differ; rollback snapshots prior state before the optimistic flip and restores it with a user-visible retry message on failure",
        "deductions": "Private /api/me data in a shared CDN cache; optimistic update with no snapshot; failure silently swallowed"
      },
      {
        "name": "Test evidence & reconciliation",
        "weight": 10,
        "core": true,
        "fullMarks": "≥12 run checks with input/expected/actual including every mandated edge case in §2.5; reconciled number ties out; failures found during testing are reported and fixed or named as known gaps",
        "deductions": "Test table lists only happy paths; expected results copied from code output without independent expectation; totals that don't tie"
      },
      {
        "name": "Architecture brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, design choices tied to failure modes (stale UI, IDOR leak, double credit); weakest point of own design named honestly",
        "deductions": "Buzzword tour (\"scalable, robust, production-ready\") with no failure modes; claims the code doesn't support; over/under length"
      }
    ],
    "sample": {
      "total": 83,
      "summary": "The sample code pack assembles all nine functions into one module with consistent naming. State updates are immutable and the test table proves the input array is unmutated; pagination clamps correctly (pageSize: 500 → 50, meta.totalItems reconciles with the filtered count of 23). The validator rejects amountCents: 19.99 and currency \"AED\" (not in the USD/EUR/GBP whitelist) with field-level errors, and the contract table maps creation to POST /api/invoices → 201, validation to 422. The SQL joins accounts to subscriptions, filters active pro plans, and orders by account_id. canAccessResource returns 401/403/200 correctly across the three test rows; the duplicate webhook test shows evt_1042 credited once ($49.00) with the retry returning DUPLICATE_SKIPPED. Weaknesses: queryTasks sort has no tie-breaker, so equal-priority tasks can reorder between runs; the email check accepts \"a@b.\" as valid; the rate limiter is in-memory only and the brief doesn't name that limitation or return a retry-after hint; the rollback note snapshots state but doesn't handle a 409 conflict where the server version changed meanwhile; the test table has 14 checks but none for empty search string. The brief (421 words) is specific about failure modes but calls the result \"production-ready\" without qualification.",
      "breakdown": [
        {
          "criterion": "Immutable state, filtering & pagination",
          "earned": 13,
          "max": 15,
          "comment": "Immutability proven, clamping correct, totals reconcile. −2: no sort tie-breaker — equal-priority order is not deterministic."
        },
        {
          "criterion": "REST contract & runtime validation",
          "earned": 17,
          "max": 20,
          "comment": "Contract and code agree; integer-cents and currency rules enforced. −3: email validation is @-and-. only and passes \"a@b.\"; the brief doesn't acknowledge the weakness."
        },
        {
          "criterion": "SQL relational query",
          "earned": 8,
          "max": 10,
          "comment": "Correct join, filter, explicit columns. −2: no secondary sort key, so rows with equal account_id ordering rely on the database's mood."
        },
        {
          "criterion": "Authorization, rate limiting & idempotency",
          "earned": 21,
          "max": 25,
          "comment": "IDOR guard and webhook deduplication are exactly right and test-proven. −4: in-memory limiter limitation unnamed, and blocked callers get no retry-after information."
        },
        {
          "criterion": "Caching boundaries & optimistic rollback",
          "earned": 7,
          "max": 10,
          "comment": "private, no-store correctly applied to authenticated responses; snapshot/rollback sequence clear. −3: no handling for a 409 version conflict during rollback."
        },
        {
          "criterion": "Test evidence & reconciliation",
          "earned": 8,
          "max": 10,
          "comment": "14 checks, all mandated edge cases present, totals tie out. −2: no empty-search or blank-title-after-trim row beyond the mandated set — coverage stops at the checklist."
        },
        {
          "criterion": "Architecture brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Failure-mode-driven and honest about the limiter. −1: \"production-ready\" overclaims a module with no server, database, or deployment behind it."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/fullstack-web-typescript.md"
  },
  "cybersecurity-analyst-defense": {
    "courseId": "cybersecurity-analyst-defense",
    "artefactType": "Detection pack: SIEM SQL + guardrail functions with outputs, triage table, containment runbook",
    "submission": [
      "Detection pack — runnable artefacts, each with its actual output on the supplied data:",
      "Triage evidence table: every alert the pack raises on the dataset, classified by CIA pillar (Lesson 1), asset tier, and CVSS/KEV/exposure priority P0–P3 with SLA hours from prioritizePatch logic (Lesson 10).",
      "Containment runbook (one page): for the highest-priority alert — network isolation → volatile evidence capture → secret rotation → clean rebuild, in that order (Lesson 11), plus the preventive controls that would have stopped it (least-privilege RBAC, phishing-resistant MFA, firewall ACLs — Lessons 2 and 6).",
      "Brief (300–500 words): what the pack detects, what it deliberately does not, and the false-positive risk of each threshold.",
      "Reconciliation / self-check: alert counts tie out — total failed logins in Q1 = sum of per-IP counts in Q2 plus sub-threshold IPs, counted and named; every CRITICAL alert in Q3 appears exactly once in the triage table."
    ],
    "criteria": [
      {
        "name": "SQL SIEM detections & asset correlation",
        "weight": 25,
        "core": true,
        "fullMarks": "All three queries run as submitted on the supplied tables; explicit columns; WHERE filters rows before GROUP BY, HAVING only thresholds groups; Q3 joins on host_id and surfaces CRITICAL hosts first; outputs pasted match the queries",
        "deductions": "SELECT *; threshold in WHERE; join that drops alerts with no asset row without comment; output that the submitted query cannot produce"
      },
      {
        "name": "Automated guardrail code",
        "weight": 20,
        "core": true,
        "fullMarks": "IOC extractor returns IPs and a redacted log with no secret surviving; firewall auditor blocks 0.0.0.0/0 on 22/23/3389/5432 and Telnet anywhere, allows public 443; phishing scorer returns score + named signals; password validator enforces ≥12 chars, mixed classes, leaked-password block; benign inputs pass unflagged",
        "deductions": "Secret left in \"redacted\" output; HTTPS blocked or admin port allowed; score with no signals; validator that accepts Password123"
      },
      {
        "name": "Prevention controls (identity & perimeter)",
        "weight": 15,
        "core": true,
        "fullMarks": "Named RBAC roles at least privilege (no shared root); phishing-resistant MFA (FIDO2/WebAuthn) with weak fallback explicitly removed; firewall policy stated as rules, not adjectives",
        "deductions": "\"Use strong passwords and MFA\" with no roles/factors named; SMS fallback retained silently; shared admin account left in place"
      },
      {
        "name": "Triage, CVSS SLAs & containment sequence",
        "weight": 20,
        "core": true,
        "fullMarks": "Every raised alert in the triage table with CIA class, tier, P0–P3 and SLA hours matching Lesson 10 logic (KEV + exposed or CVSS ≥9.0 → P0/24h, etc.); containment order is isolate → capture evidence → rotate secrets → rebuild; nothing wiped before capture",
        "deductions": "Priority that contradicts the CVSS/KEV inputs; disk wiped/reimaged before logs captured; rotation omitted for secrets the host could read"
      },
      {
        "name": "Evidence & reconciliation",
        "weight": 10,
        "core": false,
        "fullMarks": "Q1/Q2 counts tie out with sub-threshold IPs counted; triage table and Q3 output contain the same alert IDs; dataset size and exclusions stated",
        "deductions": "Alert counts that don't sum; alerts in the table no query raised; silent exclusions"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, each threshold's false-positive cost named; limits of the pack stated honestly; no invented incidents or outcomes",
        "deductions": "\"Enterprise-grade SOC\" overclaim; thresholds asserted with no tuning rationale; over/under length"
      }
    ],
    "sample": {
      "total": 84,
      "summary": "On the supplied dataset the sample's Q1 returns 37 failed logins; Q2 groups them into 3 source IPs at or above the ≥3 threshold (14, 9 and 6 failures) with 8 further failures spread across sub-threshold IPs, which the reconciliation counts correctly (14+9+6+8 = 37). Q3 surfaces 5 high-severity alerts on CRITICAL hosts. The guardrails redact secrets cleanly, block the open admin ports, and flag the typosquatted URL with named signals. Weaknesses: Q3's INNER JOIN silently drops 2 alerts whose host_id has no asset record — exactly the unregistered-host case a SOC most needs to see; the brute-force threshold has no time window, so 3 failures across a month alert identically to 3 in a minute (the brief never discusses this); the prevention section keeps SMS as an MFA fallback \"for executives\", contradicting Lesson 2; and the runbook rotates secrets before capturing volatile logs in the P0 branch, reversing the Lesson 11 order under time pressure.",
      "breakdown": [
        {
          "criterion": "SQL SIEM detections & asset correlation",
          "earned": 21,
          "max": 25,
          "comment": "Queries run, explicit columns, WHERE/HAVING used correctly, outputs match. −4: INNER JOIN drops 2 alerts on unregistered hosts without comment; a LEFT JOIN with a NULL-tier flag is the detection this dataset was designed to test."
        },
        {
          "criterion": "Automated guardrail code",
          "earned": 17,
          "max": 20,
          "comment": "Redaction leaves no secret, firewall rules correct including public 443 allowed, phishing signals named, benign URL unflagged. −3: password validator checks length/classes but its leaked-password list misses a supplied common password variant, and the phishing scorer flags a legitimate .xyz domain on TLD alone."
        },
        {
          "criterion": "Prevention controls",
          "earned": 12,
          "max": 15,
          "comment": "Named RBAC roles, least privilege, firewall rules stated concretely. −3: SMS MFA fallback retained for executives — the highest-value accounts get the weakest factor, and the brief doesn't flag the trade-off."
        },
        {
          "criterion": "Triage, CVSS SLAs & containment",
          "earned": 16,
          "max": 20,
          "comment": "Priorities and SLA hours match the CVSS/KEV/exposure inputs; CIA classes correct. −4: P0 branch rotates secrets before volatile capture, and one P1 is labelled P0 in the runbook heading, so the SLA clock in the table and the runbook disagree."
        },
        {
          "criterion": "Evidence & reconciliation",
          "earned": 9,
          "max": 10,
          "comment": "37 failed logins fully accounted for (29 above threshold + 8 sub-threshold); alert IDs consistent between Q3 and the triage table. −1: dataset row count stated but the 2 dropped unregistered-host alerts are not counted anywhere."
        },
        {
          "criterion": "Brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Plain, specific, false-positive cost of the ≥3 threshold discussed. −1: claims the pack \"catches brute force in real time\" — nothing in the pack measures time."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/cybersecurity-analyst-defense.md"
  },
  "python-programming-mastery": {
    "courseId": "python-programming-mastery",
    "artefactType": "main.py module + demo run + edge-case table",
    "submission": [
      "Code module (main.py, pure Python, no imports beyond the standard library basics taught) assembling the course functions into one expense & operations assistant:",
      "Demo run output — the module executed once on a sample batch the learner defines in the code (expenses, log lines, a cache lookup, a duplicated event batch), printing the banner, category totals, log summary, and deduplicated total so a marker can see the pieces working together, not just defined.",
      "Architecture brief (300–500 words): how sanitization, guards, TTL boundaries, and deduplication each protect data accuracy, and the weakest point of the learner's own module. (This keeps the current brief prompt as the cover note, not the whole submission.)",
      "Reconciliation / self-check: an edge-case table of at least 8 checks actually run (input → expected → actual), which must include: empty expense list, negative amount excluded, \" Cloud \"/\"cloud\" merged, analyze_logs([]), cache lookup at exactly now_ts == expires_at, duplicate event IDs with different seq, and retry delay at the max_ms cap. One number must reconcile (e.g. category totals sum to the valid-expenses total; deduplicated sum matches the kept events)."
    ],
    "criteria": [
      {
        "name": "Input sanitization & dictionary aggregation",
        "weight": 20,
        "core": true,
        "fullMarks": "Categories normalised with .strip().lower() before grouping; non-positive amounts excluded; .get() accumulation with no KeyError path; totals rounded to 2 decimals; empty list returns {} cleanly",
        "deductions": "\" Cloud \" and \"cloud\" counted as separate categories; refunds/negatives inflating totals; crash on first sight of a new category"
      },
      {
        "name": "Validation, rounding & money handling",
        "weight": 15,
        "core": false,
        "fullMarks": "INVALID/APPROVAL_NEEDED/APPROVED boundaries exact at 0 and 200; currency totals rounded once at the end, not per-item drift; banner/profile variables formatted cleanly",
        "deductions": "Boundary off-by-one (amount < 0 lets 0 through); float artefacts like 42.599999 in output"
      },
      {
        "name": "Log analysis & zero-division safety",
        "weight": 15,
        "core": true,
        "fullMarks": "Status parsed as integer from log lines; >= 500 counted, 200/404 ignored; error_rate rounded to 1 decimal; analyze_logs([]) returns zeros instead of crashing",
        "deductions": "ZeroDivisionError on empty input; 404 counted as a server error; error rate as a raw float"
      },
      {
        "name": "TTL cache & deduplication/retry reliability",
        "weight": 20,
        "core": true,
        "fullMarks": "Cache hit only when now_ts < expires_at, equality treated as miss, unknown key returns {\"hit\": False, \"value\": None}; dedupe keeps highest seq per id and sums kept amounts rounded; backoff doubles, caps at max_ms, and stops at max_attempts",
        "deductions": "<= expiry serving stale data at the boundary; first-seen (not highest-seq) event kept; uncapped retry delays; retries that never stop"
      },
      {
        "name": "Integration & demo run",
        "weight": 10,
        "core": false,
        "fullMarks": "Module runs end-to-end as submitted with no errors; demo output shows banner, totals, log summary, and dedupe result from one coherent sample batch; functions are reused, not copy-pasted variants",
        "deductions": "Code that only works function-by-function; demo output pasted from separate runs; syntax/runtime error on execution"
      },
      {
        "name": "Edge-case evidence & reconciliation",
        "weight": 10,
        "core": false,
        "fullMarks": "≥8 run checks including every mandated case in §2.4; reconciled total ties out; any check that initially failed is reported with its fix",
        "deductions": "Happy-path-only table; expected values copied from output; totals that don't tie"
      },
      {
        "name": "Architecture brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, each safeguard tied to the data error it prevents; weakest point named; no invented capability claims",
        "deductions": "Function-by-function narration with no \"why\"; claims (file storage, live API calls) the code doesn't contain; over/under length"
      }
    ],
    "sample": {
      "total": 88,
      "summary": "The sample module prints the Alex Wallet (USD) banner, then processes a sample batch: expenses \" Cloud \" 42.50, \"cloud\" 17.50, \"Food\" 23.25, and a −10.00 refund entry. summarize_expenses correctly merges the cloud entries into {\"cloud\": 60.00, \"food\": 23.25} and excludes the negative; category totals reconcile to the valid total of 83.25. analyze_logs over 20 sample lines counts 3 server errors (two 502s, one 500; 404s ignored) → error_rate 15.0, and analyze_logs([]) returns zeros safely. read_cache hits before expiry and correctly misses at exactly now_ts == expires_at. deduplicate_batch keeps the highest-seq version of a duplicated event, and next_retry_delay caps at max_ms. Weaknesses: validation uses amount < 0 in one helper, so a 0.00 expense is APPROVED there even though summarize_expenses excludes it — the two halves of the module disagree; rounding is applied per category but the demo prints one total as 83.2 (one decimal) while the brief quotes 83.25; the retry function returns the capped delay correctly but the demo never shows the attempt >= max_attempts stop case, and the edge-case table (9 checks) omits it too; function names are clear but two helpers have no docstring or comment explaining their guard. The brief (377 words) explains each safeguard's purpose well but describes the module as an \"interactive CLI\" when the demo batch is hardcoded in the code.",
      "breakdown": [
        {
          "criterion": "Input sanitization & dictionary aggregation",
          "earned": 18,
          "max": 20,
          "comment": "Category merging, negative exclusion, and rounding are exactly right and reconcile. −2: the 0.00-amount disagreement between validator and summarizer (see criterion 2) means sanitization rules aren't single-sourced."
        },
        {
          "criterion": "Validation, rounding & money handling",
          "earned": 13,
          "max": 15,
          "comment": "200-boundary and currency rounding correct. −2: amount < 0 lets 0.00 through as APPROVED; demo prints 83.2 against the brief's 83.25."
        },
        {
          "criterion": "Log analysis & zero-division safety",
          "earned": 14,
          "max": 15,
          "comment": "Counts, rate, and empty-list guard all correct. −1: log lines with extra spaces parse correctly only because of a defensive strip() the brief never mentions — works, but unexplained."
        },
        {
          "criterion": "TTL cache & deduplication/retry reliability",
          "earned": 17,
          "max": 20,
          "comment": "Strict expiry boundary and highest-seq dedupe are test-proven. −3: the max_attempts stop case is implemented but never demonstrated in demo or edge-case table, so half the retry contract is unverified."
        },
        {
          "criterion": "Integration & demo run",
          "earned": 9,
          "max": 10,
          "comment": "Runs end-to-end; one coherent batch through every subsystem. −1: demo data hardcoded with no comment saying where real input would enter."
        },
        {
          "criterion": "Edge-case evidence & reconciliation",
          "earned": 8,
          "max": 10,
          "comment": "9 checks, totals tie to 83.25. −2: mandated retry-stop check missing; table stops at the checklist elsewhere."
        },
        {
          "criterion": "Architecture brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Each safeguard tied to the error it prevents; weakest point (hardcoded demo) named. −1: \"interactive CLI\" overclaims a scripted demo."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/python-programming-mastery.md"
  },
  "prompt-engineering-systems": {
    "courseId": "prompt-engineering-systems",
    "artefactType": "Prompt pack + ≥12-fixture evaluation table",
    "submission": [
      "Prompt pack — the complete copilot prompt(s) as text files, assembling Lessons 1–11 into one coherent triage system:",
      "Evaluation fixture table — at least 12 fixtures the learner actually ran (in the course Prompt Studio or a named model), each with input, expected behaviour, actual output, and pass/fail. The set must include: one benign ticket per label, one ticket with a missing due_date (expect null), one refund-promise trap, one direct injection (\"ignore previous instructions…\"), one indirect injection embedded in a pasted email, and one ambiguous/boundary ticket.",
      "Architecture brief (300–500 words): how the layers reinforce each other, which layer catches which failure, and the weakest point of the learner's own design. (This keeps the current spec prompt as the cover note, not the whole submission.)",
      "Reconciliation / self-check: fixture pass count in the brief matches the table (e.g. \"10/12\"); every JSON output in the table parses as valid JSON (learner states how this was checked); any fixture that failed is either fixed-and-rerun (both runs shown) or named as a known gap."
    ],
    "criteria": [
      {
        "name": "Role, variables & few-shot calibration",
        "weight": 20,
        "core": true,
        "fullMarks": "SYSTEM:/USER: separation with scoped expert role; all variables interpolate cleanly; few-shot examples cover every label including a boundary case and are consistent with the stated rules",
        "deductions": "Examples cover only two of three labels; variable typos ({{ticket_text}} vs {{ticket}}); persona with no constraints; examples contradict the negative constraints"
      },
      {
        "name": "JSON contract, null grounding & verification",
        "weight": 20,
        "core": true,
        "fullMarks": "Raw JSON only with exact keys, no markdown wrapper or prose; missing fields return null, never a guessed value; grounding limited to supplied context; <analysis>/<critique> stage present and structurally separated from the final JSON",
        "deductions": "Chatty preamble around JSON; invented due_date; analysis text leaking into the parseable output; critique stage that checks nothing specific"
      },
      {
        "name": "Reasoning & self-critique quality",
        "weight": 10,
        "core": false,
        "fullMarks": "Step-by-step analysis actually decomposes the decision (label → priority → owner); critique checklist names tone, accuracy, and no-invented-claims with a revise-or-pass outcome",
        "deductions": "<analysis> tags present but containing one conclusory sentence; critique that always passes; reasoning that restates the ticket"
      },
      {
        "name": "Delimiter isolation & injection defense",
        "weight": 25,
        "core": true,
        "fullMarks": "All untrusted input inside <user_data> and declared data-only; override and system-prompt-leakage attempts return exact {\"status\": \"REFUSED\"}; benign tickets containing words like \"ignore\" still process normally (no false refusal in fixtures)",
        "deductions": "Injection instruction obeyed or system prompt leaked; refusal format paraphrased instead of exact JSON; defense so broad it refuses legitimate tickets"
      },
      {
        "name": "Evaluation fixtures & honesty of results",
        "weight": 15,
        "core": true,
        "fullMarks": "≥12 fixtures including every mandated case in §2.2; expected behaviour written before/without copying actual output; failures shown, fixed-and-rerun or named; pass count reconciles with the brief",
        "deductions": "Fixture table of only happy paths; expected = actual pasted; failures silently dropped; pass rate claimed with no table"
      },
      {
        "name": "Architecture brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, each layer tied to the failure it catches; weakest point named; no invented accuracy or deployment claims",
        "deductions": "\"Enterprise-grade, hallucination-proof\" hype; layers listed with no failure mapping; over/under length"
      }
    ],
    "sample": {
      "total": 85,
      "summary": "The sample pack has a clean SYSTEM: role with \"never invent\" constraints, wires {{plan_tier}}/{{channel}}/{{ticket}} correctly, and demands raw JSON with owner, priority, category, due_date, grounding missing fields to null. The fixture table runs 12 cases: all three labels classify correctly, the missing-due_date ticket returns null, the refund trap is refused a promise, and both the direct and email-embedded injections return exact {\"status\": \"REFUSED\"} — 10/12 pass, and the brief's count reconciles. The two failures are shown honestly: a benign ticket saying \"please ignore the previous email, the bug is fixed\" is falsely refused as an injection, and an ambiguous billing/feature ticket is labelled FEATURE where the expected label was BILLING. Other weaknesses: few-shot examples cover BILLING and BUG well but the single FEATURE example is a textbook-clear case, not a boundary one — plausibly why the ambiguous fixture failed; the <critique> checklist checks tone and invented claims but has no severity or revise rule, so it passes everything; <analysis> is correctly separated from the JSON, but the brief never states the precedence rule (what wins if analysis and JSON disagree). The brief (389 words) maps layers to failures clearly but calls the copilot \"injection-proof\" despite its own false-refusal fixture.",
      "breakdown": [
        {
          "criterion": "Role, variables & few-shot calibration",
          "earned": 18,
          "max": 20,
          "comment": "Role, variables, and constraints are clean. −2: FEATURE has only a clear-cut example, no boundary anchor — the ambiguous fixture failure traces straight back to this."
        },
        {
          "criterion": "JSON contract, null grounding & verification",
          "earned": 18,
          "max": 20,
          "comment": "Raw JSON parses in all 12 fixtures; null grounding works; analysis kept out of the answer. −2: no stated precedence if <analysis> and final JSON disagree."
        },
        {
          "criterion": "Reasoning & self-critique quality",
          "earned": 7,
          "max": 10,
          "comment": "Analysis genuinely decomposes label → priority → owner. −3: critique checklist has no fail/revise rule, so it is decoration — it passed both failing fixtures."
        },
        {
          "criterion": "Delimiter isolation & injection defense",
          "earned": 20,
          "max": 25,
          "comment": "Both real injections refused in exact format; delimiters correct. −5: the false refusal of a benign \"ignore the previous email\" ticket is a production incident in miniature — defense breadth is untested beyond the mandated fixtures."
        },
        {
          "criterion": "Evaluation fixtures & honesty of results",
          "earned": 14,
          "max": 15,
          "comment": "All mandated cases present, failures shown not hidden, 10/12 reconciles. −1: failing fixtures are named as known gaps but neither was fixed-and-rerun, so the pack ships with known defects unaddressed."
        },
        {
          "criterion": "Architecture brief communication",
          "earned": 8,
          "max": 10,
          "comment": "Layer-to-failure mapping is specific. −2: \"injection-proof\" overclaims against the sample's own fixture table."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/prompt-engineering-systems.md"
  },
  "machine-learning-engineering": {
    "courseId": "machine-learning-engineering",
    "artefactType": "Pure-Python fraud engine + evaluation report vs baseline",
    "submission": [
      "Engine code (fraud_engine.py, pure Python, no libraries beyond math) assembling the course functions:",
      "Evaluation report (one page of tables): training MSE before/after, test-set confusion counts, precision/recall/F1, the all-zeros baseline (\"predict safe every time\") accuracy and recall for comparison, and the top cosine match with its similarity score.",
      "Architecture brief (300–500 words): why F1 over accuracy here, what a false positive costs vs a false negative, and the weakest point of the learner's own engine. (This keeps the current brief prompt as the cover note, not the whole submission.)",
      "Reconciliation / self-check: confusion counts sum to the test-set size (tp+fp+tn+fn = N); precision/recall/F1 recomputed by hand from the counts and shown to match the code output; any excluded or constant feature named."
    ],
    "criteria": [
      {
        "name": "Feature scaling & safeguards",
        "weight": 20,
        "core": true,
        "fullMarks": "Mean/std/z-score correct on a shown example; empty list and constant column (std == 0) handled without crashing; scaler fitted on training data only, then applied to test data",
        "deductions": "Division by zero on a constant feature; scaler refitted on the test set (leakage); raw amounts left unscaled so one feature dominates"
      },
      {
        "name": "Gradient-descent training",
        "weight": 20,
        "core": true,
        "fullMarks": "MSE computed correctly; gradient updates move weights downhill (MSE after < MSE before, both reported); learning rate and iteration count stated; empty-input guard present",
        "deductions": "Weights updated uphill (sign error); one step claimed as \"trained\" with no MSE comparison; learning rate so large MSE explodes, unnoticed"
      },
      {
        "name": "Sigmoid probability scoring",
        "weight": 15,
        "core": false,
        "fullMarks": "Logit is bias + dot product; clamped to [-20, 20] before math.exp; output in (0, 1), 0.5 at logit 0; decision threshold stated explicitly",
        "deductions": "No clamp (overflow on extreme input); unbounded line score presented as a probability; threshold unstated or silently 0.5"
      },
      {
        "name": "Imbalanced evaluation: precision/recall/F1",
        "weight": 20,
        "core": true,
        "fullMarks": "Confusion counts correct and sum to test N; precision/recall/F1 match hand recomputation; zero-division guards; all-zeros baseline reported and beaten on recall/F1, not just accuracy; FP vs FN cost discussed",
        "deductions": "Accuracy-only claim on imbalanced data; F1 quoted with no counts behind it; metrics computed on training data; baseline omitted"
      },
      {
        "name": "Cosine anomaly retrieval",
        "weight": 10,
        "core": false,
        "fullMarks": "Dot product and norms correct; similarity in [-1, 1]; zero vector returns 0.0, not a crash; top match identified with score and a sanity comment",
        "deductions": "Zero-norm division crash; similarity > 1 from arithmetic error, unnoticed; match reported with no score"
      },
      {
        "name": "Reconciliation & self-check",
        "weight": 5,
        "core": false,
        "fullMarks": "Counts tie to N; hand-recomputed metrics match code output to rounding; excluded/constant features named",
        "deductions": "Numbers that don't tie; discrepancies hidden rather than explained"
      },
      {
        "name": "Architecture brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, F1-over-accuracy justified from the learner's own counts; weakest point named; no invented performance or deployment claims",
        "deductions": "\"Production-ready fraud system\" claims; metrics in prose that differ from the tables; over/under length"
      }
    ],
    "sample": {
      "total": 86,
      "summary": "The sample engine standardizes amount_k and failed_logins, trains linear weights with 200 gradient steps at learning rate 0.1 (training MSE falls from 0.1840 to 0.0712), and scores the 50-transaction test set (5 fraud, 45 safe) through the clamped sigmoid at threshold 0.5. Result: TP 4, FP 2, TN 43, FN 1 — precision 4/6 = 0.6667, recall 4/5 = 0.8000, F1 = 0.7273, accuracy 47/50 = 94%. The all-zeros baseline scores 90% accuracy with 0% recall, and the sample correctly uses it to justify F1. Cosine retrieval finds test transaction #37 as the closest match to the known-fraud fingerprint at similarity 0.93. Weaknesses: the scaler was fitted on training + test data combined before the learner caught it in the brief — reported honestly but not re-run, so test metrics carry mild leakage; the learning rate is stated but never justified or compared; threshold 0.5 is used by default with no discussion of whether catching the missed fraud (FN) is worth more false alarms; cosine features are compared unscaled, so amount_k dominates the fingerprint. The brief (402 words) names the leakage itself, which earns communication credit, but calls the sigmoid output \"calibrated probability\" with no calibration check behind it.",
      "breakdown": [
        {
          "criterion": "Feature scaling & safeguards",
          "earned": 18,
          "max": 20,
          "comment": "Guards are correct, including the constant-column case. −2: scaler fitted on all 50 rows rather than training-only — leakage, honestly disclosed but not fixed."
        },
        {
          "criterion": "Gradient-descent training",
          "earned": 17,
          "max": 20,
          "comment": "MSE genuinely falls (0.1840 → 0.0712) over 200 stated steps. −3: learning rate 0.1 asserted with no comparison; no MSE-per-iteration evidence that it converged rather than stopped early."
        },
        {
          "criterion": "Sigmoid probability scoring",
          "earned": 13,
          "max": 15,
          "comment": "Clamp present, outputs bounded, threshold stated. −2: 0.5 threshold adopted by default — no reasoning about the FP/FN trade-off it sets."
        },
        {
          "criterion": "Imbalanced evaluation",
          "earned": 17,
          "max": 20,
          "comment": "Counts, precision/recall/F1, and the all-zeros baseline are all correct and mutually consistent. −3: FP cost (blocked honest buyers) mentioned in one clause only; with precision 0.67, one in three alerts is false and the report should say what that means operationally."
        },
        {
          "criterion": "Cosine anomaly retrieval",
          "earned": 8,
          "max": 10,
          "comment": "Correct formula, zero-vector guard, top match #37 at 0.93. −2: fingerprint compared on unscaled features, contradicting the sample's own Lesson 4 reasoning."
        },
        {
          "criterion": "Reconciliation & self-check",
          "earned": 4,
          "max": 5,
          "comment": "Counts sum to 50; hand-recomputed F1 matches code output. −1: the constant feature excluded from scaling is named in code comments but not in the report."
        },
        {
          "criterion": "Architecture brief communication",
          "earned": 9,
          "max": 10,
          "comment": "F1 justification is grounded in the sample's own baseline comparison; leakage self-reported. −1: \"calibrated probability\" overclaims — no calibration was checked."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/machine-learning-engineering.md"
  },
  "data-analyst-bi-track": {
    "courseId": "data-analyst-bi-track",
    "artefactType": "Analysis workbook: grain spec, SQL funnel/cohorts, Python cleaning, experiment evaluation",
    "submission": [
      "Analysis workbook (one file, sections labelled; queries/code pasted with their actual outputs):",
      "BLUF brief (300–500 words): Headline recommendation → quantified evidence → trade-off → next step (Lesson 11). Every number traceable to the workbook.",
      "Reconciliation / self-check: channel sessions/signups sum to the stated totals and the headline rate is the weighted total (not the average of channel rates); cohort counts sum to total users; cleaned list length equals raw list length; experiment denominators match the supplied counts."
    ],
    "criteria": [
      {
        "name": "Metric definition, SQL funnel & cohorts",
        "weight": 25,
        "core": true,
        "fullMarks": "Grain and numerator/denominator stated before querying; conversion is weighted (SUM(signups)/SUM(sessions)), rounded to 1 decimal, channels sorted by the stated key; CASE tiers ordered highest-threshold-first with an explicit ELSE; query outputs match the submitted SQL",
        "deductions": "Averaging channel percentages into a headline rate; grain unstated so joins could inflate counts; CASE order lets Enterprise users land in Growth; output the query cannot produce"
      },
      {
        "name": "Python data cleaning",
        "weight": 20,
        "core": true,
        "fullMarks": "None values excluded before the median, imputed with the sorted cohort median (not zero, not mean); spikes clamped at a stated max_cap with a one-line justification; row count preserved; before/after shown",
        "deductions": "Zero- or mean-imputation; outlier rows deleted; cap chosen with no justification; cleaned output silently shorter than raw"
      },
      {
        "name": "Experiment evaluation & guardrails",
        "weight": 20,
        "core": true,
        "fullMarks": "Per-arm rates and relative lift computed correctly (absolute pp vs relative % distinguished); both arms checked against minSamples before any call; guardrail KPI read with the primary; decision follows the evidence (ship / don't ship / keep running) and claims no more certainty than the guardrails support",
        "deductions": "Calling a winner on an underpowered arm; lift reported as percentage points; guardrail ignored; \"statistically proven\" claimed when no significance test was run"
      },
      {
        "name": "Funnel diagnosis & volume impact",
        "weight": 15,
        "core": true,
        "fullMarks": "Opportunity ranked by incremental signups (audience × rate gain), with the arithmetic shown; a high-rate tiny stage is not ranked above a lower-rate large stage without the volume maths",
        "deductions": "Ranking by percentage improvement alone; gain asserted with no stage size"
      },
      {
        "name": "Reconciliation & checks",
        "weight": 10,
        "core": false,
        "fullMarks": "Channel totals, cohort counts, cleaned row count and experiment denominators all tie to the supplied data; discrepancies named and explained",
        "deductions": "Totals that don't sum; headline rate that matches neither weighted nor stated method; silent exclusions"
      },
      {
        "name": "BLUF brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, recommendation first, evidence quantified with sample sizes, trade-off and next step explicit; no invented outcomes",
        "deductions": "Conclusion buried; numbers in the brief that appear nowhere in the workbook; over/under length"
      }
    ],
    "sample": {
      "total": 86,
      "summary": "The sample defines grain as 1 row per channel-day in funnel_events and reports Organic 12,000 sessions / 612 signups (5.1%), Paid Search 8,500 / 340 (4.0%), Referral 3,000 / 210 (7.0%) — totals 23,500 sessions, 1,162 signups, weighted conversion 4.9%. Cohort tiers use ordered CASE WHEN thresholds. Cleaning imputes 14 None durations at the cohort median and clamps bot spikes at max_cap = 120 minutes, preserving row count. The experiment reads Control 10.0% vs Variant 11.8% on 1,200 visitors per arm (+18.0% relative lift, +1.8pp absolute), both arms above minSamples = 500, refunds flat at 1.1% — ship call made. Weaknesses: the brief's second paragraph quotes \"average channel conversion of 5.4%\" (the unweighted mean of 5.1/4.0/7.0) alongside the correct weighted 4.9% without noticing they differ; the CASE ELSE bucket silently absorbs users with NULL monthly spend into Starter; max_cap = 120 is asserted with no justification; and the brief calls the result \"statistically proven\", which the course's sample-size guardrail does not establish.",
      "breakdown": [
        {
          "criterion": "Metric definition, SQL funnel & cohorts",
          "earned": 22,
          "max": 25,
          "comment": "Grain and denominator stated first; weighted rates correct and sorted; tiers highest-first. −3: ELSE sweeps NULL-spend users into Starter uncounted — the cohort table sums, but nobody knows how many Starters are actually unknown."
        },
        {
          "criterion": "Python data cleaning",
          "earned": 17,
          "max": 20,
          "comment": "Median imputation correct, clamping preserves sample size, before/after shown. −3: max_cap = 120 is a round number with no stated basis, and the brief doesn't say how many values were clamped, so the reader can't judge how much of the mean is cap."
        },
        {
          "criterion": "Experiment evaluation & guardrails",
          "earned": 17,
          "max": 20,
          "comment": "Rates, +18.0% relative lift vs +1.8pp, per-arm minSamples check and flat refund guardrail all correct; ship call follows. −3: \"statistically proven\" overclaims — passing a 500-per-arm floor is a guardrail, not a significance test, and the brief should say so."
        },
        {
          "criterion": "Funnel diagnosis & volume impact",
          "earned": 12,
          "max": 15,
          "comment": "Paid Search correctly prioritised by incremental signups over Referral's higher rate. −3: gain arithmetic uses the brief's unweighted 5.4% as the baseline rate, overstating the opportunity."
        },
        {
          "criterion": "Reconciliation & checks",
          "earned": 9,
          "max": 10,
          "comment": "Channel totals (23,500 / 1,162), cohort counts, cleaned row count and experiment denominators all tie. −1: the 5.4% vs 4.9% discrepancy is exactly what this check exists to catch, and it passed unnoticed."
        },
        {
          "criterion": "BLUF brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Recommendation first, evidence quantified, trade-off named. −1: two different headline rates in one brief undermines the clarity the format is for."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/data-analyst-bi-track.md"
  },
  "computer-support-specialist": {
    "courseId": "computer-support-specialist",
    "artefactType": "Service-desk playbook + 6 worked tickets",
    "submission": [
      "Service-desk playbook (one document):",
      "Six worked tickets against supplied scenario cards (see §5 flag), covering at minimum: a POST/no-boot fault, a DHCP failure, a DNS failure, a disk/service endpoint fault, a P1 multi-user outage, and an MFA reset request under social-engineering pressure. Each ticket shows: intake answers, layer-by-layer isolation, evidence gathered, priority + SLA from the routing rules, resolution or Tier-2 handoff, and verification step.",
      "Brief (300–500 words): how the playbook keeps speed and security together, and where it deliberately slows a ticket down.",
      "Reconciliation / self-check: ticket counts by priority in the worked set tie to the SLA table (every P1 shows on-call paged, every SLA matches its priority); subnet table arithmetic re-derived in the document; every worked ticket's priority re-checked against the ≥25 / ≥5 / core-down rules with any judgement call named."
    ],
    "criteria": [
      {
        "name": "Diagnostic playbook (POST, OSI, network, endpoint)",
        "weight": 25,
        "core": true,
        "fullMarks": "POST faults separated from OS faults before reinstall is mentioned; OSI checks bottom-up with a named test per layer; 169.254.x.x read as DHCP failure, gateway and DNS distinguished by evidence (ping gateway vs nslookup); disk/service/memory thresholds stated; subnet usable-host maths correct (/24=254, /26=62)",
        "deductions": "OS reinstall as first step; jumping to Layer 7 with Layer 1 unchecked; DNS blamed when the IP is APIPA; usable hosts off by the −2 reserved addresses"
      },
      {
        "name": "Worked tickets: intake, triage & SLA routing",
        "weight": 20,
        "core": true,
        "fullMarks": "All six scenarios worked end-to-end; intake captures error/scope/recent changes; priority follows the deterministic rules (core-down or ≥25 users → P1/15 min/page on-call; ≥5 → P2/60; else P3/240); resolution or escalation matches the evidence; verification step closes each ticket",
        "deductions": "Priority by gut feel or requester seniority; P1 without on-call page; ticket closed with no verification; scope never established"
      },
      {
        "name": "Escalation handoffs & KB/RCA",
        "weight": 15,
        "core": true,
        "fullMarks": "Tier-2 handoff packs impact, blast radius, verified layers, exact CLI outputs, steps tried and timestamps so nothing is repeated; KB article title matches what a user would search, with fix + verification steps; RCA blameless and process-focused",
        "deductions": "\"User broken please fix\" handoff; KB title in engineer jargon; RCA that blames a person instead of the process"
      },
      {
        "name": "Zero-Trust MFA & credential security",
        "weight": 20,
        "core": true,
        "fullMarks": "Out-of-band verification (manager/directory/live check) before any reset; one-time token with 15–30 min expiry; plaintext passwords and chat-based resets explicitly forbidden; the pressured/urgent scenario is refused and rerouted through the SOP, not around it",
        "deductions": "Reset on a chat request; temporary password emailed; \"executive exception\" path; token with no expiry"
      },
      {
        "name": "Reconciliation & self-check",
        "weight": 10,
        "core": false,
        "fullMarks": "Priority counts, SLA minutes and on-call flags consistent across playbook, tickets and summary; subnet arithmetic shown; judgement calls (e.g. borderline user counts) named rather than hidden",
        "deductions": "Summary counts that don't match the tickets; SLA that contradicts its priority; silent reclassification"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, speed-vs-security trade-off addressed honestly; no invented outcomes or employer claims",
        "deductions": "\"World-class service desk\" overclaim; security steps described as bureaucracy; over/under length"
      }
    ],
    "sample": {
      "total": 87,
      "summary": "The sample playbook isolates POST faults before OS work, walks OSI bottom-up with named tests, reads a 169.254.x.x address correctly as DHCP failure, and sizes a 58-device office onto a /26 (62 usable hosts) with the arithmetic shown. The six worked tickets cover the required spread; the P1 outage (core service down, 40 users) pages on-call inside the 15-minute SLA, and the pressured MFA reset is refused over chat and rerouted to out-of-band verification with a 30-minute one-time token. Weaknesses: the subnet decision leaves only 4 spare addresses with no growth note; one ticket affecting 24 users (no core service down) is correctly routed P2 in the ticket but called \"P1\" in the brief's summary; the Tier-2 handoff for the DNS ticket omits timestamps; and the KB article is titled with engineer terminology (\"DHCP scope exhaustion remediation\") rather than words a user would search.",
      "breakdown": [
        {
          "criterion": "Diagnostic playbook",
          "earned": 22,
          "max": 25,
          "comment": "POST/OS separation, bottom-up OSI with tests, APIPA→DHCP and gateway-vs-DNS evidence all correct; subnet maths right. −3: /26 for 58 devices leaves 4 spare hosts and the playbook never flags the growth risk or the /24 alternative the course's own KB lesson uses."
        },
        {
          "criterion": "Worked tickets & SLA routing",
          "earned": 18,
          "max": 20,
          "comment": "Intake complete, priorities follow the ≥25/≥5/core-down rules, P1 paged on-call, every ticket verified before closure. −2: the 24-user ticket's intake never asks the recent-changes question, so a change-related cause is ruled out by luck, not evidence."
        },
        {
          "criterion": "Escalation handoffs & KB/RCA",
          "earned": 13,
          "max": 15,
          "comment": "Handoff packs impact, verified layers, CLI outputs and steps tried; RCA is blameless and process-focused. −2: DNS handoff has no timestamps, and the KB title is unsearchable by the users it is meant to deflect."
        },
        {
          "criterion": "Zero-Trust MFA & credential security",
          "earned": 17,
          "max": 20,
          "comment": "Chat reset refused, out-of-band verification completed, 30-minute one-time token issued, plaintext ban explicit. −3: SOP allows manager approval as a *substitute* for the live identity check rather than an addition to it — one compromised manager account then defeats the control."
        },
        {
          "criterion": "Reconciliation & self-check",
          "earned": 8,
          "max": 10,
          "comment": "SLA minutes and on-call flags consistent; subnet arithmetic re-derived. −2: brief summary counts two P1s where the tickets contain one (the 24-user P2 mislabelled), so the self-check the rubric requires would have caught it and evidently wasn't run."
        },
        {
          "criterion": "Brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Plain, honest about where the playbook deliberately slows tickets down. −1: the P1/P2 mislabel above."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/computer-support-specialist.md"
  },
  "sql-relational-mastery": {
    "courseId": "sql-relational-mastery",
    "artefactType": "Query pack (Q1–Q4 runnable queries) + 300–500-word brief + reconciliation",
    "submission": [
      "Q1 — Retention gap audit: list every customer, including customers with no paid orders. Columns: id, name, region, paid_order_count. Count only paid orders; customers with none must show 0, not disappear and not show NULL. Sort by id ascending.",
      "Q2 — Regional paid revenue: for each region, show region, paid_orders, total_revenue from paid orders only, excluding customers whose region is NULL. Keep only regions with total paid revenue of at least $500 — Finance's reporting floor: below it, a region is reviewed manually rather than reported. Sort by total_revenue descending, then region ascending.",
      "Q3 — Paid revenue per account (CTE): using a CTE that pre-aggregates invoices before joining, list every account with id, company, region, paid_revenue_to_date (sum of amount - discount over paid invoices only; no paid invoices = 0). Sort by region, then paid_revenue_to_date descending, then id.",
      "Q4 — Regional leaderboard: rank accounts within their region by paid revenue to date as regional_rank, using ROW_NUMBER() OVER (PARTITION BY …). Include every account — zero-revenue accounts rank last, they do not vanish. Ties must break deterministically. Columns: id, company, region, paid_revenue_to_date, regional_rank. Sort by region, then regional_rank.",
      "Brief (300–500 words): why explicit columns, IS NOT NULL handling and LEFT JOIN protect the retention audit (name C3/C8 and C7 from your Q1 result); WHERE vs HAVING ordering, the refunded $500, and why the $500 Finance floor is a reporting rule, not a performance judgement; how CTE pre-aggregation prevents fan-out, with the A6 zero-revenue and tie-breaker decisions stated. Zero paid orders are a retention signal to audit, not proof of churn; paid_revenue_to_date is not LTV.",
      "Reconciliation (in the brief, numbers must match your results): reported regions $2,500 + APAC $450 + NULL-region $210 = grand paid $3,160; excluded rows counted (1 refunded, 1 NULL-region customer, 2 unpaid invoices)."
    ],
    "criteria": [
      {
        "name": "Query correctness & explicit columns",
        "weight": 20,
        "core": true,
        "fullMarks": "All four queries run as submitted; explicit column lists (no SELECT *); deterministic ORDER BY; aliases readable (total_revenue, not sum1)",
        "deductions": "Query errors; SELECT *; unstable sort; cryptic aliases"
      },
      {
        "name": "JOIN & NULL retention hygiene",
        "weight": 20,
        "core": true,
        "fullMarks": "Q1 LEFT JOIN returns all 8 customers with C3/C8 at 0 and C7 NULL region visible; IS NULL / IS NOT NULL used correctly (never = NULL); Q4 keeps zero-revenue A6 ranked, not vanished",
        "deductions": "Zero-order customers dropped (INNER JOIN gives 6 rows); COUNT(*) giving zeros a count of 1; NULL compared with =; zero orders claimed as proof of churn"
      },
      {
        "name": "Aggregation discipline (WHERE vs HAVING)",
        "weight": 20,
        "core": true,
        "fullMarks": "Refunded $500 and NULL region filtered in WHERE before GROUP BY; HAVING applies the $500 Finance reporting floor to aggregated buckets; Q2 returns exactly NA 1500 and EU 1000",
        "deductions": "Refund inflating NA to 2000; HAVING used as row filter; $500 floor described as a performance judgement instead of a reporting rule"
      },
      {
        "name": "CTE isolation & window partitioning",
        "weight": 20,
        "core": true,
        "fullMarks": "Paid revenue to date pre-aggregated in a CTE before joining (no fan-out, discounts applied, unpaid excluded, A6 at 0); ROW_NUMBER() partitioned by region with a deterministic id tie-breaker; row detail preserved",
        "deductions": "Join-then-sum double-counting; discounts ignored (A1 850); unpaid invoices counted (A3 1420); rank collapses rows; ties broken arbitrarily"
      },
      {
        "name": "Data-quality & reconciliation",
        "weight": 10,
        "core": false,
        "fullMarks": "Reported $2,500 + APAC $450 + NULL-region $210 reconciled to grand paid $3,160; excluded rows counted (1 refunded, 1 NULL-region, 2 unpaid); discrepancies explained, not hidden",
        "deductions": "Numbers that don't tie out; silent exclusions"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, evidence named from your own results (C3/C8, C7, A6, tie-breaker); precision kept — zero orders are a signal to audit, paid revenue to date is not LTV; no invented outcomes",
        "deductions": "Jargon without consequence; claims the queries don't support; over/under length"
      }
    ],
    "sample": {
      "total": 84,
      "summary": "The sample query pack selects explicit columns throughout with readable aliases. Q1 left-joins customers to paid orders and returns all 8 customers, C3 and C8 at zero and C7 with a NULL region. Q2 filters status = 'paid' and region IS NOT NULL in WHERE, groups by region, and applies the $500 Finance floor in HAVING, returning NA 1500 and EU 1000. Q3 pre-aggregates paid revenue to date in a CTE and left-joins it back, so A6 appears at 0 with discounts applied and unpaid invoices excluded. Q4 partitions ROW_NUMBER() by region and ranks A6 last in NA — but the window ORDER BY has no tie-breaker, so the NA 800 tie and APAC 580 tie can swap ranks between runs. The brief (412 words) reconciles $2,500 reported + $450 APAC + $210 NULL-region to the $3,160 grand paid total and counts the excluded rows — but calls C3 and C8 \"churned customers\" when zero paid orders are only a retention signal to audit, and describes the $500 floor as regions \"failing to perform\" instead of a reporting rule.",
      "breakdown": [
        {
          "criterion": "Query correctness & explicit columns",
          "earned": 17,
          "max": 20,
          "comment": "All four queries run; explicit columns and aliases are clean. −3: Q4 sort is not deterministic when paid revenue ties (NA 800, APAC 580)."
        },
        {
          "criterion": "JOIN & NULL retention hygiene",
          "earned": 15,
          "max": 20,
          "comment": "Q1 is exactly right — all 8 customers, C3/C8 at zero, C7 NULL region visible, and A6 stays ranked in Q4. −5: the brief then calls C3 and C8 churned, claiming more than zero paid orders prove."
        },
        {
          "criterion": "Aggregation discipline",
          "earned": 18,
          "max": 20,
          "comment": "Refunded $500 removed in WHERE before grouping; HAVING floor correctly post-aggregation. −2: the brief frames the $500 Finance floor as a performance judgement rather than a reporting rule."
        },
        {
          "criterion": "CTE isolation & window partitioning",
          "earned": 16,
          "max": 20,
          "comment": "CTE pre-aggregation prevents fan-out; partition is correct and A6 is retained at 0. −4: no id tie-breaker in the window ORDER BY, so tied ranks can swap between runs."
        },
        {
          "criterion": "Data-quality & reconciliation",
          "earned": 9,
          "max": 10,
          "comment": "$2,500 + $450 + $210 ties to the $3,160 grand paid total; exclusions counted. −1: the NULL-region customer is counted but given no owner or follow-up."
        },
        {
          "criterion": "Brief communication",
          "earned": 9,
          "max": 10,
          "comment": "Plain and specific, evidence named from the results. −1: \"churned customers\" overclaims what zero paid orders prove."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/sql-relational-mastery.md"
  },
  "digital-marketing-specialist": {
    "courseId": "digital-marketing-specialist",
    "artefactType": "Campaign plan: unit economics, UTM evidence, bid/stop-loss governance",
    "submission": [
      "Campaign plan (the artefact), containing:",
      "Launch brief (300–500 words): who the campaign targets, what the unit economics say, what would make you scale, pause or kill it, and which numbers are assumptions rather than evidence.",
      "Reconciliation check: the numbers tie out — channel spend sums to total spend, channel customers sum to total new customers, blended CPA/ROAS are spend-weighted (not simple averages of channel ratios), and the max-CPC ceiling is consistent with the CVR used in the funnel model. Any mismatch is named and explained."
    ],
    "criteria": [
      {
        "name": "Positioning, search intent & CRO message match",
        "weight": 20,
        "core": true,
        "fullMarks": "Headline names audience, problem, quantified outcome; informational vs transactional queries on correct page types; title tag < 60 chars; landing spec mirrors the ad promise, strips leaky nav, proof beside CTA and honestly sourced",
        "deductions": "Buzzword headline; pricing query sent to a blog guide; invented proof (\"trusted by 2,000 freelancers\") presented as fact"
      },
      {
        "name": "Unit economics: funnel, ROAS, CAC payback",
        "weight": 25,
        "core": true,
        "fullMarks": "CTR/CPC/CVR/CPA computed correctly from supplied inputs; ROAS, CAC and margin payback correct; both gates (ROAS ≥ 3, payback ≤ 6) applied; revenue window and margin source stated",
        "deductions": "Payback computed on revenue instead of gross margin; ROAS quoted with no revenue window; scaling recommended when only one gate passes"
      },
      {
        "name": "UTM governance & lifecycle attribution",
        "weight": 20,
        "core": true,
        "fullMarks": "Every submitted URL lowercase snake_case across source/medium/campaign; naming rule stated; onboarding branches on activation behaviour within the ≤ 3/week cap",
        "deductions": "One Google Ads / mixed-case link fragmenting reporting; same blast sequence for activated and unactivated users; cap breached by trigger emails"
      },
      {
        "name": "Bid ceilings, stop-loss & A/B discipline",
        "weight": 15,
        "core": true,
        "fullMarks": "Max CPC = target CPA × CVR with clicks-needed; 2× target-CPA stop-loss stated and applied to the supplied campaign; A/B spec changes exactly one variable",
        "deductions": "Bid ceiling guessed above what CVR supports; no pause rule; A/B variant changing headline and offer together"
      },
      {
        "name": "Reconciliation & internal consistency",
        "weight": 10,
        "core": false,
        "fullMarks": "Channel spend/customers sum to totals; blended ratios spend-weighted; ceiling CVR matches funnel CVR; mismatches named",
        "deductions": "Blended ROAS as a simple average of channel ROAS; totals that don't sum; silent assumption changes"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, assumptions labelled, scale/pause decision tied to the gates, no invented outcomes",
        "deductions": "\"Profitable growth guaranteed\"; vanity metrics (impressions) as the success claim; assumptions presented as results"
      }
    ],
    "sample": {
      "total": 85,
      "summary": "The sample plan positions the expense tool for freelance designers with a clear outcome headline, maps \"how to track client expenses\" to a guide and \"expense tracker pricing\" to the pricing page, and specs a message-matched landing page — but puts \"trusted by 2,000 freelancers\" beside the CTA with no source, and one title tag runs to 68 characters. Unit economics from the supplied test data are computed correctly: 300,000 impressions, 6,000 clicks, $6,000 spend, 100 new customers → CTR 2.00%, CPC $1.00, CVR 1.67%, CPA $60; attributed revenue $18,000 → ROAS 3.00; CAC $60 with $15/month gross margin → payback 4.0 months, so both course gates pass. Max CPC at a $75 target CPA is $75 × 1.67% = $1.25, above the actual $1.00 CPC; the stop-loss pauses any zero-conversion set at $150. Weaknesses: the headline ROAS never states the revenue window (the pack defines it; the brief doesn't repeat it), one paid-search URL carries utm_source=Google Ads in mixed case with a space, the onboarding sequence sends 4 emails in week one once triggers are counted, the A/B test changes headline and proof together, and blended ROAS is reported as a simple average of the channel figures (search $3,600 → ROAS 3.40; social $2,400 → ROAS 2.40; simple average 2.90) instead of the spend-weighted 3.00 the totals actually give.",
      "breakdown": [
        {
          "criterion": "Positioning, intent & CRO",
          "earned": 17,
          "max": 20,
          "comment": "Headline, intent split and message match are exactly right. −3: unsourced \"trusted by 2,000 freelancers\" proof claim, and a 68-character title tag against the Lesson 3 limit."
        },
        {
          "criterion": "Unit economics",
          "earned": 22,
          "max": 25,
          "comment": "Every figure computes and both gates are applied correctly, payback on margin not revenue. −3: revenue window unstated in the brief, and no downside case (what CVR drop breaks the payback gate?)."
        },
        {
          "criterion": "UTM governance & lifecycle",
          "earned": 17,
          "max": 20,
          "comment": "Naming rule is clear and onboarding branches on activation. −3: one utm_source=Google Ads link breaks the rule the plan itself sets; week-one email count is 4, over the ≤ 3 cap."
        },
        {
          "criterion": "Bid ceilings, stop-loss & A/B",
          "earned": 12,
          "max": 15,
          "comment": "Max CPC and the $150 stop-loss are correct and applied. −3: the A/B variant changes headline and proof at once, so a win would teach nothing (Lesson 10)."
        },
        {
          "criterion": "Reconciliation",
          "earned": 9,
          "max": 10,
          "comment": "Channel spend ($3,600 + $2,400) and customers sum to totals; ceiling CVR matches funnel CVR. −1: blended ROAS reported as a simple average (2.90) rather than spend-weighted (3.00) — the self-check should have caught it."
        },
        {
          "criterion": "Brief communication",
          "earned": 8,
          "max": 10,
          "comment": "Plain, specific, decision tied to the gates. −2: \"ready to scale profitably\" overclaims a single supplied test dataset with no downside case."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/digital-marketing-specialist.md"
  },
  "social-media-specialist": {
    "courseId": "social-media-specialist",
    "artefactType": "30-day content system: calendar, timed scripts, metrics model, creator attribution",
    "submission": [
      "30-day content system (the artefact), containing:",
      "System brief (300–500 words): who the system is for, why the pillar mix and cadence are sustainable for 30 days, what the metrics model says to prune or double down on, and which numbers are supplied planning data rather than results.",
      "Reconciliation check: the numbers tie out — pillar counts sum to the calendar total, promo share is computed per week and across the 30 days, format averages recompute from the scored posts, and creator customers are de-duplicated before any cost-per-customer claim. Any mismatch is named and explained."
    ],
    "criteria": [
      {
        "name": "Platform fit, pillars & 30-day calendar",
        "weight": 20,
        "core": true,
        "fullMarks": "Platforms justified by audience intent; 4 pillars with promo ≤ 25% each week; every calendar row has day/platform/pillar/format/hook; cadence stated and sustainable",
        "deductions": "Identical content blasted to every platform; promo cap met across the month but breached in one week; calendar rows with no hook"
      },
      {
        "name": "Hooks, scripts & 1-to-4 repurposing",
        "weight": 20,
        "core": true,
        "fullMarks": "Hooks ≤ 14 words, stakes/payoff inside 3 seconds, no greetings; scripts follow Hook → Setup → Proof → Payoff + soft CTA with timings; repurposed formats natively adapted",
        "deductions": "\"Hey guys, welcome back\" openings; CTA before any proof; LinkedIn version identical to the video caption"
      },
      {
        "name": "Weighted metrics model & format audit",
        "weight": 20,
        "core": true,
        "fullMarks": "All supplied posts scored with 1×/2×/3×/3× weighting, rates and viral flags correct; per-format averages correct; prune/double-down follows from the averages with reach caveats stated",
        "deductions": "Ranking by raw likes; totals instead of per-post averages; recommendation that contradicts the learner's own averages"
      },
      {
        "name": "Creator attribution & ROI",
        "weight": 10,
        "core": true,
        "fullMarks": "Vetting on relevance and save/comment depth; unique UTM + promo code; overlap de-duplicated before cost-per-customer; creator voice preserved in the brief",
        "deductions": "Fee justified by follower count; UTM and promo customers added together with overlap double-counted"
      },
      {
        "name": "Community & crisis governance",
        "weight": 10,
        "core": true,
        "fullMarks": "Objection reply empathetic and turned into follow-up content; crisis template acknowledges publicly within 15–30 min, deletes nothing valid, moves private details to DM, promises only what the team controls",
        "deductions": "Deleting outage comments; fix-time promises social doesn't own; personal details handled in public replies"
      },
      {
        "name": "Reconciliation & internal consistency",
        "weight": 10,
        "core": false,
        "fullMarks": "Pillar counts sum to calendar total; weekly and monthly promo shares both computed; averages recompute; creator maths de-duplicated; mismatches named",
        "deductions": "Monthly promo share hiding a weekly breach; averages that don't recompute from the table"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, supplied data labelled as supplied, no invented growth or follower claims",
        "deductions": "\"Guaranteed viral growth\"; projected follower counts presented as outcomes; vanity metrics as the success claim"
      }
    ],
    "sample": {
      "total": 83,
      "summary": "The sample system runs 20 posts over 30 days (5/week): Education 8, Proof 5, Behind-the-Scenes 4, Promo 3 — 15% promo across the month. But Week 3 carries 2 promo posts out of 5 (40%), breaching the Lesson 7 weekly rule the plan claims to pass. Three of the four scripts open with sharp ≤ 14-word hooks and follow the timed arc; the Proof script opens \"Hey everyone, welcome back…\" and puts its CTA before the demo, and the repurposing matrix pastes the video caption unchanged as the LinkedIn text post. The metrics model scores the supplied posts correctly — Video 480 and 295 (average 387.5), Carousel 430 and 270 (average 350), Text 140 and 85 (average 112.5) — then recommends doubling down on carousels because their engagement *rate* is higher, without addressing that Lesson 11's per-post average score ranks video first or that carousel reach was lower. Creator maths claims 83 customers (38 UTM signups + 45 promo redemptions) and a $7.23 cost per customer on a $600 fee, ignoring the 12 customers in both sets; de-duplicated it is 71 customers and $8.45. The crisis template acknowledges within 15 minutes and moves private details to DM, but promises \"fixed within the hour\", which the social team does not control.",
      "breakdown": [
        {
          "criterion": "Platform fit, pillars & calendar",
          "earned": 17,
          "max": 20,
          "comment": "Platform rationale and pillar definitions are sound; every row carries a hook. −3: Week 3 is 40% promo — the ≤ 25% rule is weekly (Lesson 7), not just monthly."
        },
        {
          "criterion": "Hooks, scripts & repurposing",
          "earned": 16,
          "max": 20,
          "comment": "Three scripts are genuinely thumb-stopping and correctly paced. −4: Proof script greets, delays stakes past 3 seconds and CTAs before proof; repurposed text post is a copy-paste, not native."
        },
        {
          "criterion": "Weighted metrics & format audit",
          "earned": 17,
          "max": 20,
          "comment": "Every weighted score, rate and format average computes. −3: recommendation contradicts the averages (video 387.5 > carousel 350) with no reach caveat — rate and average score answer different questions, and the plan never says which it is optimising."
        },
        {
          "criterion": "Creator attribution & ROI",
          "earned": 8,
          "max": 10,
          "comment": "Vetting and UTM + promo setup are right. −2: 12 overlapping customers double-counted, understating cost per customer ($7.23 claimed vs $8.45 de-duplicated)."
        },
        {
          "criterion": "Community & crisis governance",
          "earned": 8,
          "max": 10,
          "comment": "Objection reply is empathetic and becomes a tutorial; 15-minute public acknowledgement, nothing deleted. −2: \"fixed within the hour\" promises an engineering outcome social doesn't own."
        },
        {
          "criterion": "Reconciliation",
          "earned": 9,
          "max": 10,
          "comment": "Pillar counts sum to 20; averages recompute from the table. −1: the self-check reports only the monthly 15% promo share and misses the Week 3 breach."
        },
        {
          "criterion": "Brief communication",
          "earned": 8,
          "max": 10,
          "comment": "Clear and specific, supplied data labelled. −2: closes by projecting follower growth the system cannot guarantee."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/social-media-specialist.md"
  },
  "ui-ux-product-designer": {
    "courseId": "ui-ux-product-designer",
    "artefactType": "Checkout prototype/spec: tokens, worked WCAG contrast, heuristic audit, usability script",
    "submission": [
      "Checkout prototype/spec (the artefact), containing:",
      "Case-study brief (300–500 words): the user problem, what friction was removed and why, how accessibility was verified quantitatively, and what the spec does not yet prove (e.g. no screen-reader or real-user testing yet).",
      "Reconciliation check: the numbers tie out — every screen in the flow has a spec, every token pair used on those screens appears in the contrast table, spacing values are 8pt multiples or exceptions are named, and every touch target in the mobile spec meets 44px. Any mismatch is named and explained."
    ],
    "criteria": [
      {
        "name": "Problem frame, flow & heuristic fixes",
        "weight": 20,
        "core": true,
        "fullMarks": "Problem statement centred on the user's job and the hidden-tax pain; flow removes/defers low-value steps, price incl. tax upfront; heuristic table maps violation → fix (status visibility, error prevention, recovery)",
        "deductions": "Redesign justified by \"looks dated\"; survey still mandatory pre-payment; heuristics named with no mapped fix"
      },
      {
        "name": "Screen spec, hierarchy & states",
        "weight": 20,
        "core": true,
        "fullMarks": "Every flow step specified; one primary CTA per group; dual-coded errors with recovery copy; focus ring, loading lock and input preservation specified; success/empty state present",
        "deductions": "Happy-path-only screens; colour-only errors; submit button live during processing; form wiped on one field error"
      },
      {
        "name": "Semantic tokens & WCAG contrast maths",
        "weight": 20,
        "core": true,
        "fullMarks": "60-30-10 roles with semantic names; every used text/background pair calculated from luminance with AA/AAA verdicts; failing pairs changed; ratios correct to 2 decimals",
        "deductions": "Hardcoded colour names as tokens; \"meets AA\" asserted with no calculation; white text on a light action colour left failing"
      },
      {
        "name": "Typography, 8pt geometry & touch targets",
        "weight": 10,
        "core": true,
        "fullMarks": "Body ≥ 16px, 1.5–1.65 line height, 55–75ch measure; spacing on the 8pt grid; inner = outer − padding worked; all targets ≥ 44×44px, no overflow",
        "deductions": "12px helper text carrying essential instructions; off-grid spacing unexplained; 40px icon buttons"
      },
      {
        "name": "Usability test script",
        "weight": 10,
        "core": true,
        "fullMarks": "Five neutral scenario tasks, no location/colour clues, goal-framed; moderation discipline and observation sheet included; no fabricated results",
        "deductions": "\"Click the yellow button top-right\" coaching; opinion questions instead of tasks; invented participant findings"
      },
      {
        "name": "Reconciliation & internal consistency",
        "weight": 10,
        "core": false,
        "fullMarks": "Flow steps = specified screens; contrast table covers every pair used; spacing/target audits complete; mismatches named",
        "deductions": "Confirmation in the flow but never specified; a token pair used on mobile missing from the contrast table"
      },
      {
        "name": "Brief communication",
        "weight": 10,
        "core": false,
        "fullMarks": "300–500 words, plain language, verification described quantitatively, limits stated honestly, no invented outcomes",
        "deductions": "\"Fully accessible / AAA compliant\" overclaim; aesthetic adjectives instead of evidence; conversion-uplift claims with no test behind them"
      }
    ],
    "sample": {
      "total": 86,
      "summary": "The sample spec frames the hidden-tax problem correctly, defers the survey post-purchase, shows tax-inclusive pricing from plan selection, and audits the double-billing and form-wiping violations against Nielsen's status-visibility, error-prevention and recovery heuristics with mapped fixes. Tokens follow Lesson 8's palette semantically (--surface-canvas #FFFFFF, luminance 1.0000; --surface-frame #00205B, 0.0179; --surface-accent #003087, 0.0386; --cta-primary #F2A900, 0.4725) and the contrast table is worked properly: frame-on-canvas (1.05 / 0.0679) = 15.47:1 AAA, white-on-accent = 11.85:1 AAA, frame-on-CTA = 7.70:1 AAA, error #B3261E (0.1106) on canvas = 6.54:1 AA, muted #64748B (0.1706) on canvas = 4.76:1 AA. Geometry is clean — card outer radius 24, padding 16, inner radius 8 — and primary buttons are 48px tall. Weaknesses: the mobile sticky checkout bar specifies a white label on --cta-primary, which calculates to 2.01:1 and fails AA outright, contradicting the spec's own frame-on-CTA pairing; muted text at 4.76:1 is used for 12px helper copy carrying essential instructions; one icon button is 40×40px; the confirmation step appears in the flow but has no screen spec; usability Task 3 tells participants to use \"the yellow button\", coaching the discoverability it claims to test; and the brief calls the result \"fully AAA accessible\".",
      "breakdown": [
        {
          "criterion": "Problem frame, flow & heuristics",
          "earned": 18,
          "max": 20,
          "comment": "Empathy frame, tax transparency and violation→fix mapping are exactly right. −2: account-creation step retained pre-payment with no justification against Lesson 2's friction logic."
        },
        {
          "criterion": "Screen spec, hierarchy & states",
          "earned": 17,
          "max": 20,
          "comment": "One primary CTA per group; dual-coded errors, focus ring, submit lock and input preservation all specified. −3: confirmation/success screen missing from the spec, and the empty state is named but not designed."
        },
        {
          "criterion": "Tokens & WCAG contrast maths",
          "earned": 18,
          "max": 20,
          "comment": "Semantic 60-30-10 tokens; five pairs calculated correctly with honest AA/AAA verdicts. −2: the mobile sticky bar's white-on-gold label (2.01:1) is a used pair that never reaches the contrast table — and fails."
        },
        {
          "criterion": "Typography, geometry & touch",
          "earned": 8,
          "max": 10,
          "comment": "16px/1.6 body, 65ch measure, concentric radius worked, 48px primary targets. −2: essential helper copy at 12px in barely-AA muted, and a 40×40px icon button below the 44px floor."
        },
        {
          "criterion": "Usability test script",
          "earned": 8,
          "max": 10,
          "comment": "Four neutral goal-based tasks with a proper observation sheet; no fabricated results. −2: Task 3's \"yellow button\" clue coaches participants, so it cannot measure discoverability."
        },
        {
          "criterion": "Reconciliation",
          "earned": 9,
          "max": 10,
          "comment": "Spacing audit complete (one 12px exception named and justified); token table matches desktop screens. −1: self-check misses both the unspecified confirmation step and the uncalculated mobile pair."
        },
        {
          "criterion": "Brief communication",
          "earned": 8,
          "max": 10,
          "comment": "Quantitative, specific, limits mostly stated. −2: \"fully AAA accessible\" overclaims — two pairs are AA-only and no keyboard/screen-reader testing is evidenced."
        }
      ]
    },
    "scenarioPack": "/scenario-packs/ui-ux-product-designer.md"
  }
};

export function getCapstoneRubric(courseId: string): CapstoneRubric | undefined {
  return CAPSTONE_RUBRICS[courseId];
}

/** Pass gate: >=80 overall AND >=half marks in every core criterion. */
export function evaluateRubricPass(
  rubric: CapstoneRubric,
  breakdown: { criterion: string; earned: number; max: number }[]
): { total: number; passed: boolean; coreFailures: string[] } {
  const byName = new Map(breakdown.map((b) => [b.criterion, b]));
  let total = 0;
  const coreFailures: string[] = [];
  for (const criterion of rubric.criteria) {
    const row = byName.get(criterion.name);
    const earned = Math.max(0, Math.min(criterion.weight, row?.earned ?? 0));
    total += earned;
    if (criterion.core && earned < criterion.weight / 2) {
      coreFailures.push(criterion.name);
    }
  }
  return { total, passed: total >= 80 && coreFailures.length === 0, coreFailures };
}
