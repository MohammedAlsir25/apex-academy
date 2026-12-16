# excel-financial-modeling — Capstone Scenario Pack (SAMPLE inputs)

> **FICTIONAL INPUTS — SAMPLE.** Every company, dataset, figure and name in this pack was invented by Apex Academy for assessment. It is not a real company, real student work, or a real outcome. Marking uses the published rubric; do not present pack figures as real results.

## Artefact you submit

Live-formula model workbook + balance/cash check rows

## Submission checklist

1. Model workbook (spreadsheet file with live formulas, not pasted values), built from the supplied starter workbook and input pack (see §5 flag):
2. Executive brief (300–500 words): what the model says, the two or three decisions it supports (pricing, spend, investment), and what would change the conclusion. No invented outcomes.
3. Reconciliation / self-check: Balance Sheet check row = 0 and cash check (Balance Sheet cash − Cash Flow ending cash) = 0, both visible in the workbook; SQL pivot regional revenue total tied to the workbook's revenue figure for the same quarter, with any difference explained.

## Fictional scenario inputs (use these; do not invent replacements)

**All inputs below are FICTIONAL and supplied for assessment.** Use them exactly; do not invent replacements, customers, results or outcomes. Show the inputs you use in your artefact so a marker can re-derive every number. If you change or exclude any input, name it and explain why in your reconciliation/self-check.

### Scenario: fictional SaaS company — starter inputs (type these into your workbook)

No binary starter workbook is supplied; build the workbook from the CSV-style tables below. Put every driver on a blue **Assumptions** tab and reference those cells — no hardcoded constants inside formulas.

```csv
assumption,value,unit
starting_customers_month_0,500,customers
arpu_monthly,80,USD per customer per month
starting_mrr_month_0,40000,USD per month (= 500 x 80; check it, do not type over it)
gross_new_mrr_growth_monthly,0.065,proportion of MRR added before churn
monthly_churn,0.025,proportion of MRR lost
net_mrr_growth_monthly,0.04,gross additions minus churn (formula, not typed)
gross_margin,0.75,proportion
cac,700,USD per new customer
cash_on_hand,480000,USD
monthly_net_burn,55000,USD per month
discount_rate_annual,0.12,proportion
forecast_months,12,months
```

Forecast convention (avoids double-counting churn): Month 0 MRR is $40,000; each month MRR grows by the **net** rate (gross additions − churn). Churn is used for LTV and for the scenario drivers below — do not subtract it again from already-net ARR. LTV must be margin-weighted. Runway must handle net burn ≤ 0 and flag < 6 months.

### Scenario drivers (Bear / Base / Best)

| Scenario | Gross new-MRR growth /month | Monthly churn | Implied net growth (compute it) |
|---|---:|---:|---:|
| Bear | 3.0% | 4.0% | |
| Base | 6.5% | 2.5% | |
| Best | 9.0% | 1.5% | |

### Pricing tiers and department actuals (SUMIFS / variance)

Pricing tiers by monthly spend, evaluated highest-first: Enterprise ≥ $500; Growth ≥ $100; Starter < $100. Gross Margin % must be zero-guarded at zero revenue.

```csv
department,quarter,budget_usd,actual_usd
Engineering,Q1,180000,172500
Marketing,Q1,90000,97500
Sales,Q1,120000,118000
Support,Q1,60000,61200
Engineering,Q2,185000,190000
Marketing,Q2,95000,88000
Sales,Q2,125000,121500
Support,Q2,62000,60500
```

Variance sign convention: positive variance = under budget. Include a total row so department actuals tie to the P&L expense line.

### Regional revenue for the SQL control (filter quarter before GROUP BY)

```csv
region,quarter,status,revenue_usd
North,Q1,paid,142000
South,Q1,paid,98000
East,Q1,paid,121500
West,Q1,paid,86500
North,Q1,refunded,4200
South,Q2,paid,104000
East,Q2,paid,119000
```

Tie the Q1 paid regional total to the workbook revenue figure for the same quarter and explain any residual — do not plug it.

### Simplified 3-statement and NPV inputs

Opening balance sheet: Cash $480,000; Accounts Receivable $120,000; PPE $200,000; Accounts Payable $80,000; Debt $120,000; Equity $600,000. Period inputs: Net Income $50,000; Depreciation $10,000; increase in Accounts Receivable $35,000; Capex $15,000; debt repaid $10,000; Accounts Payable unchanged. Build the cash bridge (add back depreciation, subtract ΔAR), land Ending Cash on the Balance Sheet, and show live Balance-check = 0 and Cash-check = 0 rows. Note honestly that this simplified sheet has no retained-earnings/equity roll-forward beyond opening equity + net income.

NPV project: Year-0 outlay $120,000; cash inflows Year 1 $45,000, Year 2 $60,000, Year 3 $75,000; discount at the Assumptions rate, referencing that cell. Invest call follows NPV > 0.

## Pass rule

Pass = **80/100 or more overall AND at least half marks in each core criterion**: Model structure & formula integrity, Margin, pricing, SUMIFS & SQL controls, SaaS unit economics, ARR & runway, 3-statement linkage, NPV & scenarios.

## Rubric (published before you start)

### Model structure & formula integrity — 20 points (core)

Full marks: All drivers on the Assumptions tab (blue); formulas reference assumption cells, zero hardcoded constants inside formula cells; changing one assumption flows through ARR, LTV and scenarios; labels/units on every output

Common deductions: Magic numbers buried in formulas (*1.15, -3200); pasted values where formulas belong; assumptions scattered across tabs

### Margin, pricing, SUMIFS & SQL controls — 20 points (core)

Full marks: Gross Margin % zero-guarded (no #DIV/0! at zero revenue); tier thresholds evaluated highest-first; SUMIFS variance flags correct sign (positive = under budget); SQL filters quarter before GROUP BY, sorts regions by contribution

Common deductions: Unguarded division; variance sign flipped; pivot aggregates all quarters then filters; SELECT *

### SaaS unit economics, ARR & runway — 20 points (core)

Full marks: ARR compounds monthly then annualises (ending MRR × 12); LTV weighted by gross margin, not raw ARPU; LTV:CAC and payback shown with the ≥3× / months interpretation; runway handles netBurn ≤ 0 and flags <6 months

Common deductions: LTV from unweighted revenue; ARR = starting MRR × 12 with growth applied once; runway divides by zero/negative burn

### 3-statement linkage, NPV & scenarios — 20 points (core)

Full marks: Cash bridge adds back depreciation and subtracts ΔAR with correct signs; Ending Cash lands on the Balance Sheet; NPV discounts each year by (1+r)^t, subtracts Year-0 outlay, invest call follows NPV > 0; Bear/Base/Best use stated growth/churn drivers with spread

Common deductions: ΔAR added instead of subtracted; NPV undiscounted or outlay double-counted; scenarios are ±% of the answer with no driver logic

### Reconciliation & checks — 10 points

Full marks: Balance check = 0 and cash check = 0, both as live formulas; SQL regional total tied to workbook revenue; any residual named and explained, not plugged

Common deductions: Check rows absent, hardcoded 0, or non-zero and uncommented; pivot total that doesn't tie to the model

### Brief communication — 10 points

Full marks: 300–500 words, plain language, each claim traceable to a workbook cell; downside case addressed; no "board-ready" overclaim beyond what the simplified statements show

Common deductions: Claims the workbook doesn't support; growth story with no margin/cash side; over/under length

## Graded sample (SAMPLE)

Sample total: **81/100 — Pass (SAMPLE, not a real student)**

The sample workbook puts drivers on a blue Assumptions tab: starting MRR $40,000 growing 4%/month for 12 months (ending MRR $64,041, ARR $768,492), ARPU $80 at 75% gross margin, 2.5% monthly churn, CAC $700 — giving margin-weighted LTV $2,400, LTV:CAC 3.4× and 11.7-month payback. Cash $480,000 against $55,000 net burn gives 8.7 months runway. The cash bridge follows the Lesson 8 pattern (Net Income $50,000 + Depreciation $10,000 − ΔAR $35,000 = $25,000 operating cash flow) and the balance check reads 0. Weaknesses: the NPV formula hardcodes the 12% discount rate instead of referencing Assumptions; the scenario matrix applies churn to ARR that is already net of churn, double-counting downside; the SQL pivot total ties to workbook revenue only after a $1,200 rounding residual the brief never mentions; and the brief calls the model "board-ready" although the Balance Sheet is the simplified Lesson 8 version with no equity roll-forward.

- Model structure & formula integrity: 16/20 — Assumptions separated and colour-coded; changing growth flows through ARR and scenarios. −4: discount rate 0.12 buried in the NPV formula and a *12 annualisation typed as a constant in two places — exactly the Lesson 11 failure mode.
- Margin, pricing, SUMIFS & SQL controls: 17/20 — Margin zero-guarded, tiers highest-first, variance signs correct, SQL filters quarter before grouping. −3: SUMIFS table has no total row, so department actuals can't be tied to the P&L expense line without re-adding by hand.
- SaaS unit economics, ARR & runway: 16/20 — Compounding, margin-weighted LTV ($2,400), 3.4× LTV:CAC, 11.7-month payback and 8.7-month runway all correct. −4: runway uses today's net burn for all 8.7 months while the same workbook forecasts revenue growth — the two tabs contradict each other and the brief doesn't notice.
- 3-statement linkage, NPV & scenarios: 14/20 — Cash bridge signs correct and Ending Cash lands on the Balance Sheet; NPV timing and invest call correct. −6: scenarios subtract churn from already-net ARR (Bear case understated), and there is no retained-earnings/equity roll-forward, so the Balance Sheet balances only because equity is a plug.
- Reconciliation & checks: 9/10 — Balance and cash checks are live formulas reading 0. −1: $1,200 SQL-vs-workbook revenue residual left unexplained.
- Brief communication: 9/10 — Clear, specific, downside addressed. −1: "board-ready" overclaims a simplified 3-statement linkage.
