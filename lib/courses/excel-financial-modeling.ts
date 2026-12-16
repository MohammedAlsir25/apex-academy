import type { Course } from '../curriculum-types';

export const EXCEL_FINANCIAL_MODELING_COURSE: Course = {
  id: 'excel-financial-modeling',
  slug: 'excel-financial-modeling',
  track: 'Data, SQL & IT Operations',
  level: 'Beginner',
  title: 'Excel & Financial Modeling',
  subtitle:
    'Start from clean gross margin formulas and conditional volume pricing, then build SUMIFS rollups, SQL pivot aggregations, ARR compound growth projections, CAC/LTV payback math, runway calculators, DCF NPV models, and a simplified linked financial model.',
  instructor: {
    name: 'Apex Academic Board',
    role: 'Curriculum Review Council',
    organization: 'Apex Academy',
  },
  thumbnailKey: 'data-cloud',
  primaryMode: 'sandbox',
  primaryRuntime: 'js',
  capstoneTitle: 'Simplified Linked Financial Model & Unit Economics (scenario workbook)',
  capstoneSummary:
    'Engineer an auditable financial model uniting gross margin calculations, tiered pricing formulas, SQL ledger pivots, ARR compounding, LTV:CAC payback, cash runway, NPV discounting, and scenario matrices.',
  capstoneDeliverables: [
    'Clean Gross Margin, Tiered Volume Pricing, and SUMIFS budget variance calculators',
    'SQL quarter-by-region financial ledger pivot queries',
    'ARR compounding, LTV:CAC payback, cash runway, NPV, and Best/Base/Bear scenario matrices',
    '3-Statement SaaS Financial Model Final project assessed by structured self-check against the published rubric',
  ],
  outcomes: [
    'Separate model inputs cleanly from auditable formula logic with zero hardcoded numbers',
    'Compute Gross Margin, SUMIFS rollups, ARR compounding, and CAC payback in code',
    'Run SQL pivot aggregations across quarterly multi-region financial ledgers',
    'Evaluate investments via Net Present Value (NPV) and 3-scenario sensitivity tables',
  ],
  modules: [
    {
      id: 'fin-m1',
      number: '01',
      title: 'Gross Profit, Margin % & Division-by-Zero Safety',
      durationMinutes: 20,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Every spreadsheet and FP&A model begins with clean **Gross Profit (`Revenue - COGS`)** and **Gross Margin % (`Gross Profit / Revenue * 100`)**—wrapped in zero-division guards (`IFERROR` style) so `#DIV/0!` never breaks executive dashboards.',
      keyConcepts: [
        'Computing Gross Profit vs Gross Margin percentage cleanly',
        'Protecting division formulas against `revenue <= 0` (`IFERROR` habit)',
        'Rounding financial percentages to 1 decimal place',
      ],
      architectureNote:
        'A single unguarded `#DIV/0!` cell cascades across an entire P&L summary tab.',
      deliverableTitle: 'Write `calcGrossMargin(revenue, cogs)`',
      deliverablePrompt:
        'Return `{ grossProfit, marginPct }` where `grossProfit = revenue - cogs` and `marginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 1000) / 10 : 0`.',
      acceptanceCriteria: [
        'Computes exact `grossProfit = revenue - cogs`',
        'Rounds `marginPct` cleanly to 1 decimal place',
        'Returns `marginPct: 0` cleanly when `revenue === 0`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 01 of 12 · Clean Margin & IFERROR',
        diagram: {
          type: 'flow',
          title: 'Guarded Gross Margin Formula',
          caption: 'Subtract COGS from Revenue, guard zero revenue, and round percentage cleanly.',
          nodes: ['Revenue - COGS', 'Guard revenue > 0', 'Gross Margin % (1 dec)'],
        },
        sections: [
          {
            heading: 'Guard Every Denominator',
            explanation:
              'Just like wrapping `=IFERROR((B2-B3)/B2, 0)` in Excel, checking `revenue > 0` guarantees pre-revenue months display `0%` instead of crashing totals.',
            codeLanguage: 'javascript',
            codeSnippet: 'const grossProfit = revenue - cogs;\nconst marginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 1000) / 10 : 0;',
          },
        ],
        liveExample: {
          title: 'Live Example: Safe Margin Calculation',
          description: 'Test $100K revenue with $22K COGS.',
          code: 'calcGrossMargin(100000, 22000) // { grossProfit: 78000, marginPct: 78 }\ncalcGrossMargin(0, 500) // { grossProfit: -500, marginPct: 0 }',
          expectedOutput: '78% margin and safe zero-revenue fallback.',
        },
        commonMistake: {
          title: 'Confusing Markup With Gross Margin',
          wrongWay: '(revenue - cogs) / cogs',
          rightWay: '(revenue - cogs) / revenue',
          whyItHappens:
            'Dividing by COGS calculates markup rather than true Gross Margin percentage of revenue.',
        },
        tryItMission:
          'Implement `calcGrossMargin(revenue, cogs)` and pass all test checks.',
      },
      knowledgeCheck: {
        question: 'If a SaaS product earns $100,000 in revenue and incurs $25,000 in hosting/support COGS, what is its Gross Margin %?',
        options: ['75%', '25%', '300%'],
        correctIndex: 0,
        explanation: '($100,000 - $25,000) / $100,000 = 75% Gross Margin.',
      },
      hints: [
        'Remember `(grossProfit / revenue) * 100`, rounded to 1 decimal via `Math.round(x * 1000) / 10` when dividing directly.',
      ],
      referenceSolution: `function calcGrossMargin(revenue, cogs) {
  const grossProfit = revenue - cogs;
  const marginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 1000) / 10 : 0;
  return { grossProfit, marginPct };
}`,
      starterCode: `function calcGrossMargin(revenue, cogs) {
  // TODO: Return { grossProfit, marginPct } with 0% fallback when revenue <= 0
  return { grossProfit: 0, marginPct: 0 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes Gross Profit and 1-decimal Margin % accurately',
          expression: '(() => { const r = calcGrossMargin(120000, 30000); return r.grossProfit === 90000 && r.marginPct === 75; })()',
          expectedDescription: '120K rev - 30K cogs = 75%',
        },
        {
          id: 't2',
          label: 'Handles zero revenue cleanly without NaN or Infinity',
          expression: '(() => { const r = calcGrossMargin(0, 1500); return r.grossProfit === -1500 && r.marginPct === 0; })()',
          expectedDescription: 'Safe 0% margin on zero revenue',
        },
      ],
    },

    {
      id: 'fin-m2',
      number: '02',
      title: 'Conditional Tiered Pricing & Lookup Logic',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Enterprise pricing and tax brackets depend on conditional `IFS` / `XLOOKUP` tier logic. Write `quoteSeatContract(seats, basePrice)` applying volume discounts accurately based on seat thresholds.',
      keyConcepts: [
        'Evaluating highest threshold tiers before lower brackets',
        'Returning both discounted `unitPrice` and rounded `annualTotal`',
        'Validating positive seat quantities',
      ],
      architectureNote:
        'Checking lower thresholds first (`seats >= 10` before `seats >= 100`) is one of the most common nested `IF` spreadsheet bugs.',
      deliverableTitle: 'Build `quoteSeatContract(seats, basePrice)`',
      deliverablePrompt:
        'Apply tier discounts: `seats >= 100` -> `20%` off (`0.8`); `seats >= 25` -> `10%` off (`0.9`); else `0%` off (`1.0`). Return `{ discountPct, netUnitPrice, totalContract }` where `totalContract = Math.round(seats * netUnitPrice)`.',
      acceptanceCriteria: [
        'Applies 20% discount for 100+ seats and 10% for 25–99 seats',
        'Charges full `basePrice` below 25 seats',
        'Calculates accurate `totalContract`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 02 of 12 · Ordered Threshold Lookup',
        diagram: {
          type: 'branch-decision',
          title: 'Volume Pricing Threshold Ladder',
          caption: 'Test highest tier (>= 100) first, then middle tier (>= 25), then standard base.',
          nodes: ['seats >= 100 -> 20% Off', 'seats >= 25 -> 10% Off', 'Else -> Standard Price'],
        },
        sections: [
          {
            heading: 'Top-Down Bracket Order',
            explanation:
              'In Excel `IFS()` and code alike, always evaluate `>= 100` before `>= 25` so 120 seats never stops early at the 25-seat discount.',
          },
        ],
        liveExample: {
          title: 'Live Example: Tier Lookup',
          description: 'Apply clean bracket order.',
          code: 'const discountPct = seats >= 100 ? 20 : seats >= 25 ? 10 : 0;\nconst netUnitPrice = basePrice * (1 - discountPct / 100);\nconst totalContract = Math.round(seats * netUnitPrice);',
          expectedOutput: 'Accurate contract quote across all seat tiers.',
        },
        commonMistake: {
          title: 'Testing `>= 25` Before `>= 100`',
          wrongWay: 'if (seats >= 25) return 10%; // 200-seat buyer only gets 10%!',
          rightWay: 'Test `seats >= 100` first.',
          whyItHappens:
            'Any number >= 100 is also >= 25, trapping large orders in the small discount bracket.',
        },
        tryItMission:
          'Complete `quoteSeatContract(seats, basePrice)` and verify all 3 brackets.',
      },
      knowledgeCheck: {
        question: 'In a multi-tier `IF` or `IFS` formula for volume pricing (`25+` = 10% off, `100+` = 20% off), why must you check `>= 100` before `>= 25`?',
        options: [
          'Because 150 seats is also >= 25 and would match the wrong lower discount if tested second',
          'Excel forbids checking numbers smaller than 100 first',
          'Discounts can never exceed 10%',
        ],
        correctIndex: 0,
        explanation: 'Ordered conditions match top-down, so narrow highest tiers must appear first.',
      },
      hints: [
        'Use `seats >= 100 ? 20 : seats >= 25 ? 10 : 0`.',
      ],
      referenceSolution: `function quoteSeatContract(seats, basePrice) {
  const discountPct = seats >= 100 ? 20 : seats >= 25 ? 10 : 0;
  const netUnitPrice = Math.round(basePrice * (1 - discountPct / 100) * 100) / 100;
  return {
    discountPct,
    netUnitPrice,
    totalContract: Math.round(seats * netUnitPrice),
  };
}`,
      starterCode: `function quoteSeatContract(seats, basePrice) {
  // TODO: Apply 20% off >= 100 seats, 10% off >= 25 seats, 0% otherwise
  return { discountPct: 0, netUnitPrice: basePrice, totalContract: seats * basePrice };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Applies 20% off at 100+ seats and 10% off at 25–99 seats',
          expression: 'quoteSeatContract(100, 50).totalContract === 4000 && quoteSeatContract(40, 50).discountPct === 10 && quoteSeatContract(40, 50).totalContract === 1800',
          expectedDescription: '100×$40=$4,000 and 40×$45=$1,800',
        },
        {
          id: 't2',
          label: 'Charges standard price below 25 seats',
          expression: 'quoteSeatContract(10, 50).discountPct === 0 && quoteSeatContract(10, 50).totalContract === 500',
          expectedDescription: '10×$50=$500',
        },
      ],
    },

    {
      id: 'fin-m3',
      number: '03',
      title: 'SUMIFS Department Rollups & Budget Variance',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Finance teams reconcile hundreds of expense rows monthly against department budgets using `SUMIFS`. Build `auditDeptBudget(expenses, dept, budget)` computing actual spend, dollar variance, and `"OVER_BUDGET"` / `"ON_TRACK"` status.',
      keyConcepts: [
        'Filtering ledger rows conditionally by department (`SUMIFS` equivalent)',
        'Computing budget variance (`budget - actualSpend`)',
        'Flagging over-budget variances unambiguously',
      ],
      architectureNote:
        'Always label budget variance explicitly (`favorable` vs `over budget`) so nobody confuses a negative expense delta with profit.',
      deliverableTitle: 'Write `auditDeptBudget(expenses, targetDept, budget)`',
      deliverablePrompt:
        'Given `expenses` (`{ dept, amount }[]`), sum `amount` where `e.dept === targetDept` into `actualSpend`. Compute `variance = budget - actualSpend` (positive = under budget) and `status = actualSpend > budget ? "OVER_BUDGET" : "ON_TRACK"`.',
      acceptanceCriteria: [
        'Sums only rows matching `targetDept` accurately',
        'Computes `variance = budget - actualSpend`',
        'Flags `OVER_BUDGET` strictly when spend exceeds budget',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 03 of 12 · Conditional SUMIFS Variance',
        diagram: {
          type: 'flow',
          title: 'Department Budget Variance Check',
          caption: 'Filter expenses by department -> Sum actuals -> Compare against budget ceiling.',
          nodes: ['Filter dept === targetDept', 'Sum actualSpend', 'budget - actualSpend Variance'],
        },
        sections: [
          {
            heading: 'Reconciling Actuals vs Plan',
            explanation:
              'Equivalent to `=SUMIFS(AmountRange, DeptRange, "Marketing")`, filtering matching rows and summing gives crisp department P&L actuals.',
          },
        ],
        liveExample: {
          title: 'Live Example: SUMIFS Rollup',
          description: 'Sum matching department costs.',
          code: 'const actualSpend = expenses\n  .filter(e => e.dept === targetDept)\n  .reduce((sum, e) => sum + e.amount, 0);\nconst variance = budget - actualSpend;',
          expectedOutput: 'Identifies remaining budget or overrun.',
        },
        commonMistake: {
          title: 'Reversing Expense Variance Sign Without Labels',
          wrongWay: 'Reporting `-2000` with no label on whether it means saved or overspent.',
          rightWay: 'Pair `variance` with explicit `status` (`OVER_BUDGET` vs `ON_TRACK`).',
          whyItHappens:
            'Revenue variance (`actual - budget`) and expense variance (`budget - actual`) use opposite signs.',
        },
        tryItMission:
          'Complete `auditDeptBudget` and test both under-budget and overrun scenarios.',
      },
      knowledgeCheck: {
        question: 'Which spreadsheet function sums expense rows only when BOTH Department = "Cloud" AND Quarter = "Q3"?',
        options: ['SUMIFS', 'AVERAGE', 'CONCAT'],
        correctIndex: 0,
        explanation: '`SUMIFS` evaluates multiple criteria ranges simultaneously before summing.',
      },
      hints: [
        'Filter `expenses.filter(e => e.dept === targetDept)` before `.reduce(...)`.',
      ],
      referenceSolution: `function auditDeptBudget(expenses, targetDept, budget) {
  const actualSpend = expenses
    .filter((e) => e.dept === targetDept)
    .reduce((sum, e) => sum + e.amount, 0);
  const variance = budget - actualSpend;
  return {
    actualSpend,
    variance,
    status: actualSpend > budget ? "OVER_BUDGET" : "ON_TRACK",
  };
}`,
      starterCode: `function auditDeptBudget(expenses, targetDept, budget) {
  // TODO: Sum matching dept expenses and return { actualSpend, variance, status }
  return { actualSpend: 0, variance: budget, status: "ON_TRACK" };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Sums matching department expenses and flags OVER_BUDGET accurately',
          expression: '(() => { const rows = [{ dept: "Cloud", amount: 6000 }, { dept: "Sales", amount: 3000 }, { dept: "Cloud", amount: 5500 }]; const r = auditDeptBudget(rows, "Cloud", 10000); return r.actualSpend === 11500 && r.variance === -1500 && r.status === "OVER_BUDGET"; })()',
          expectedDescription: 'Cloud actual 11,500 vs 10,000 budget = OVER_BUDGET',
        },
        {
          id: 't2',
          label: 'Marks matching under-budget spend as ON_TRACK',
          expression: 'auditDeptBudget([{ dept: "Sales", amount: 3000 }], "Sales", 5000).status === "ON_TRACK"',
          expectedDescription: 'Sales 3,000 vs 5,000 = ON_TRACK',
        },
      ],
    },

    {
      id: 'fin-m4',
      number: '04',
      title: 'Pivot-Style Financial Ledger Rollups in SQL',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'sql',
      lessonSummary:
        'When transaction tables outgrow Excel\'s 1M-row limit, FP&A analysts run **SQL `GROUP BY` pivot queries** directly against the warehouse. Aggregate `ledger` entries by `region` for `Q3` gross revenue and operating profit.',
      keyConcepts: [
        'Building dynamic Pivot Table summaries using `GROUP BY` + `SUM(...)`',
        'Filtering fiscal periods cleanly before aggregating',
        'Sorting top-contributing regions descending',
      ],
      architectureNote:
        'SQL `GROUP BY` reproduces any Pivot Table cleanly while remaining 100% reproducible across quarters.',
      deliverableTitle: 'Aggregate Q3 Revenue & Profit by Region',
      deliverablePrompt:
        'Query `ledger` where `quarter = \'Q3\'`, group by `region`, and return `region, SUM(revenue) AS total_rev, SUM(profit) AS total_profit` ordered by `total_rev DESC`.',
      acceptanceCriteria: [
        'Filters strictly to `quarter = \'Q3\'`',
        'Groups by `region` with `SUM(revenue) AS total_rev` and `SUM(profit) AS total_profit`',
        'Orders regions from highest `total_rev` to lowest',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 04 of 12 · SQL Pivot Aggregation',
        diagram: {
          type: 'table-join',
          title: 'Warehouse Pivot Summary',
          caption: 'Replace fragile manual CSV pivot copies with reproducible SQL aggregations.',
          nodes: ["WHERE quarter = 'Q3'", 'GROUP BY region', 'SUM(revenue) & SUM(profit)'],
        },
        sections: [
          {
            heading: 'Reproducible Financial Pivots',
            explanation:
              'Grouping by `region` in SQL gives finance teams instant quarterly totals directly from source accounting tables.',
            codeLanguage: 'sql',
            codeSnippet: "SELECT region, SUM(revenue) AS total_rev, SUM(profit) AS total_profit\nFROM ledger\nWHERE quarter = 'Q3'\nGROUP BY region\nORDER BY total_rev DESC;",
          },
        ],
        liveExample: {
          title: 'Live Example: Q3 Regional P&L',
          description: 'Sum regional revenue and profit.',
          code: "SELECT region, SUM(revenue) AS total_rev, SUM(profit) AS total_profit\nFROM ledger\nWHERE quarter = 'Q3'\nGROUP BY region\nORDER BY total_rev DESC;",
          expectedOutput: 'Ranks North America ahead of EMEA.',
        },
        commonMistake: {
          title: 'Mixing Multiple Quarters Into a Q3 Summary',
          wrongWay: 'Omitting `WHERE quarter = \'Q3\'`.',
          rightWay: "Filter `WHERE quarter = 'Q3'` before `GROUP BY region`.",
          whyItHappens:
            'Unfiltered aggregations double-count prior-quarter ledger entries.',
        },
        tryItMission:
          'Write the Q3 regional pivot query on `ledger` and verify all tests.',
      },
      knowledgeCheck: {
        question: 'Which SQL pattern replicates an Excel Pivot Table summing revenue per region for a single quarter?',
        options: [
          'WHERE quarter = ... paired with GROUP BY region and SUM(revenue)',
          'SELECT DISTINCT region without SUM()',
          'ORDER BY quarter LIMIT 1',
        ],
        correctIndex: 0,
        explanation: '`WHERE` scopes the period while `GROUP BY` + `SUM()` aggregates each regional bucket.',
      },
      hints: [
        "Filter `WHERE quarter = 'Q3'`, then `GROUP BY region ORDER BY total_rev DESC`.",
      ],
      referenceSolution: `SELECT region, SUM(revenue) AS total_rev, SUM(profit) AS total_profit
FROM ledger
WHERE quarter = 'Q3'
GROUP BY region
ORDER BY total_rev DESC;`,
      starterCode: `SELECT region, SUM(revenue) AS total_rev, SUM(profit) AS total_profit
FROM ledger
-- Filter quarter = 'Q3', GROUP BY region, ORDER BY total_rev DESC`,
      sqlTables: {
        ledger: [
          { id: 1, quarter: 'Q3', region: 'North America', revenue: 120000, profit: 42000 },
          { id: 2, quarter: 'Q3', region: 'North America', revenue: 80000, profit: 28000 },
          { id: 3, quarter: 'Q3', region: 'EMEA', revenue: 95000, profit: 30000 },
          { id: 4, quarter: 'Q2', region: 'EMEA', revenue: 90000, profit: 25000 },
        ],
      },
      sandboxTests: [
        {
          id: 't1',
          label: 'Aggregates strictly Q3 rows across 2 regions',
          expression: 'rows.length === 2 && rows[0].region === "North America" && rows[0].total_rev === 200000',
          expectedDescription: 'North America Q3 total_rev = 200,000',
        },
        {
          id: 't2',
          label: 'Excludes Q2 rows from EMEA total',
          expression: 'rows[1].region === "EMEA" && rows[1].total_rev === 95000 && rows[1].total_profit === 30000',
          expectedDescription: 'EMEA Q3 rev = 95,000 (excludes Q2)',
        },
      ],
    },

    {
      id: 'fin-m5',
      number: '05',
      title: 'Compound Monthly Growth (CMGR) & ARR Projections',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Recurring revenue compounds every month. Model `projectSaaSArr(startingMrr, monthlyGrowthRate, months)` applying `(1 + monthlyGrowthRate) ** months` to calculate ending MRR and annualized ARR.',
      keyConcepts: [
        'Distinguishing MRR (monthly) from ARR (`endingMrr * 12`)',
        'Exponential compounding via `Math.pow(1 + rate, months)`',
        'Rounding board projections cleanly to whole dollars',
      ],
      architectureNote:
        'Never multiply growth linearly (`1 + rate * months`); compounding explains why retention and small monthly gains snowball.',
      deliverableTitle: 'Build `projectSaaSArr(startingMrr, monthlyGrowthRate, months)`',
      deliverablePrompt:
        'Compute `endingMrr = Math.round(startingMrr * Math.pow(1 + monthlyGrowthRate, months))` and `endingArr = endingMrr * 12`. Return `{ endingMrr, endingArr }`.',
      acceptanceCriteria: [
        'Compounds MRR exponentially using `Math.pow(1 + monthlyGrowthRate, months)`',
        'Annualizes ARR cleanly (`endingMrr * 12`)',
        'Handles 0% growth cleanly',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 05 of 12 · Compounding MRR & ARR',
        diagram: {
          type: 'flow',
          title: 'Exponential Subscription Growth',
          caption: 'Compound starting MRR across N months, then annualize × 12 for ARR.',
          nodes: ['startingMrr × (1 + g)^months', 'endingMrr', 'endingMrr × 12 = ARR'],
        },
        sections: [
          {
            heading: 'ARR Is 12× Ending MRR',
            explanation:
              'At `$10,000` starting MRR growing `10%` (`0.10`) monthly over `12` months, MRR reaches `$31,384` and ARR hits `$376,608`.',
          },
        ],
        liveExample: {
          title: 'Live Example: ARR Forecast',
          description: 'Compound 12-month SaaS growth.',
          code: 'const endingMrr = Math.round(startingMrr * Math.pow(1 + monthlyGrowthRate, months));\nconst endingArr = endingMrr * 12;',
          expectedOutput: 'Projects compounded MRR and ARR.',
        },
        commonMistake: {
          title: 'Using Linear Simple Interest Instead of Compounding',
          wrongWay: 'startingMrr * (1 + monthlyGrowthRate * months)',
          rightWay: 'startingMrr * Math.pow(1 + monthlyGrowthRate, months)',
          whyItHappens:
            'Each month\'s growth applies to the newly enlarged base, not only Month 0.',
        },
        tryItMission:
          'Write `projectSaaSArr` cleanly and run the verification suite.',
      },
      knowledgeCheck: {
        question: 'If a SaaS company finishes December at $50,000 MRR, what is its Annual Recurring Revenue (ARR) run rate?',
        options: ['$600,000', '$50,000', '$200,000'],
        correctIndex: 0,
        explanation: 'ARR = Ending MRR × 12 = $50,000 × 12 = $600,000.',
      },
      hints: [
        'Use `Math.round(startingMrr * Math.pow(1 + monthlyGrowthRate, months))` for `endingMrr`.',
      ],
      referenceSolution: `function projectSaaSArr(startingMrr, monthlyGrowthRate, months) {
  const endingMrr = Math.round(startingMrr * Math.pow(1 + monthlyGrowthRate, months));
  return {
    endingMrr,
    endingArr: endingMrr * 12,
  };
}`,
      starterCode: `function projectSaaSArr(startingMrr, monthlyGrowthRate, months) {
  // TODO: Compound startingMrr and return { endingMrr, endingArr }
  return { endingMrr: startingMrr, endingArr: startingMrr * 12 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Compounds $10,000 MRR at 10% over 12 months cleanly',
          expression: '(() => { const r = projectSaaSArr(10000, 0.1, 12); return r.endingMrr === 31384 && r.endingArr === 376608; })()',
          expectedDescription: 'Matches compound growth (31,384 MRR / 376,608 ARR)',
        },
      ],
    },

    {
      id: 'fin-m6',
      number: '06',
      title: 'SaaS Unit Economics: LTV, CAC & Gross-Margin Payback',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Investors judge subscription health by **Gross-Margin LTV** (`(ARPU * grossMarginRatio) / monthlyChurnRate`), **LTV:CAC Ratio** (target `>= 3.0x`), and **CAC Payback Months** (`CAC / (ARPU * grossMarginRatio)`).',
      keyConcepts: [
        'Weighting LTV by Gross Margin rather than raw top-line revenue',
        'Computing exact CAC Payback Months cleanly',
        'Flagging healthy unit economics (`ltvToCac >= 3`)',
      ],
      architectureNote:
        'Using gross revenue instead of gross-margin profit overstates customer lifetime value by 25–40%.',
      deliverableTitle: 'Build `calcUnitEconomics(arpu, grossMarginRatio, monthlyChurn, cac)`',
      deliverablePrompt:
        'Compute `monthlyGrossProfit = arpu * grossMarginRatio`, `ltv = Math.round(monthlyGrossProfit / monthlyChurn)`, `paybackMonths = Math.round((cac / monthlyGrossProfit) * 10) / 10`, and `ltvToCac = Math.round((ltv / cac) * 10) / 10`.',
      acceptanceCriteria: [
        'Weights LTV by `grossMarginRatio` accurately',
        'Computes `paybackMonths` and `ltvToCac` rounded to 1 decimal',
        'Produces exact CFO-ready metrics',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 06 of 12 · Margin-Adjusted LTV & Payback',
        diagram: {
          type: 'flow',
          title: 'True SaaS Unit Economics',
          caption: 'Adjust ARPU by Gross Margin first, then divide by churn for LTV and compare against CAC.',
          nodes: ['ARPU × Gross Margin', '÷ Churn = True LTV', 'LTV:CAC & Payback Months'],
        },
        sections: [
          {
            heading: 'Why Gross Margin Weighting Is Non-Negotiable',
            explanation:
              'If a customer pays `$100/mo` with `80%` (`0.8`) gross margin and `5%` (`0.05`) monthly churn, monthly gross profit is `$80` and true LTV is `$80 / 0.05 = $1,600`.',
          },
        ],
        liveExample: {
          title: 'Live Example: Unit Economics',
          description: 'Compute LTV, Payback, and Ratio.',
          code: 'const monthlyGrossProfit = arpu * grossMarginRatio;\nconst ltv = Math.round(monthlyGrossProfit / monthlyChurn);\nconst paybackMonths = Math.round((cac / monthlyGrossProfit) * 10) / 10;\nconst ltvToCac = Math.round((ltv / cac) * 10) / 10;',
          expectedOutput: 'LTV $1,600, Payback 5.0mo, LTV:CAC 4.0x when CAC=$400.',
        },
        commonMistake: {
          title: 'Ignoring Gross Margin in LTV & Payback',
          wrongWay: 'ltv = arpu / monthlyChurn',
          rightWay: 'ltv = (arpu * grossMarginRatio) / monthlyChurn',
          whyItHappens:
            'You cannot spend COGS dollars to pay back marketing acquisition costs.',
        },
        tryItMission:
          'Complete `calcUnitEconomics` and verify LTV, paybackMonths, and ltvToCac.',
      },
      knowledgeCheck: {
        question: 'If ARPU is $100, Gross Margin is 80% (0.8), and CAC is $400, how many months does it take to recover CAC on gross profit?',
        options: ['5.0 months', '4.0 months', '8.0 months'],
        correctIndex: 0,
        explanation: 'Monthly gross profit = $100 × 0.8 = $80; $400 / $80 = 5.0 months payback.',
      },
      hints: [
        'Compute `const monthlyGrossProfit = arpu * grossMarginRatio;` first.',
      ],
      referenceSolution: `function calcUnitEconomics(arpu, grossMarginRatio, monthlyChurn, cac) {
  const monthlyGrossProfit = arpu * grossMarginRatio;
  const ltv = Math.round(monthlyGrossProfit / monthlyChurn);
  const paybackMonths = Math.round((cac / monthlyGrossProfit) * 10) / 10;
  const ltvToCac = Math.round((ltv / cac) * 10) / 10;
  return { ltv, paybackMonths, ltvToCac };
}`,
      starterCode: `function calcUnitEconomics(arpu, grossMarginRatio, monthlyChurn, cac) {
  // TODO: Return { ltv, paybackMonths, ltvToCac } using margin-adjusted gross profit
  return { ltv: 0, paybackMonths: 0, ltvToCac: 0 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes margin-adjusted LTV, Payback Months, and LTV:CAC ratio',
          expression: '(() => { const u = calcUnitEconomics(100, 0.8, 0.05, 400); return u.ltv === 1600 && u.paybackMonths === 5 && u.ltvToCac === 4; })()',
          expectedDescription: 'LTV 1600, Payback 5.0mo, LTV:CAC 4.0',
        },
      ],
    },

    {
      id: 'fin-m7',
      number: '07',
      title: 'Operating Burn Rate & Cash Runway Calculator',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Cash—not paper accounting profit—keeps a company alive. Calculate **Net Monthly Burn (`monthlyExpenses - monthlyRevenue`)** and **Cash Runway Months** (`cashBalance / netBurn`), returning `"PROFITABLE"` when cash flow is positive.',
      keyConcepts: [
        'Separating Gross Burn (total expenses) from Net Burn (expenses - revenue)',
        'Handling cash-flow-positive (`netBurn <= 0`) companies cleanly without division errors',
        'Flagging critical < 6 month fundraising alerts',
      ],
      architectureNote:
        'Never wait until Month 2 of runway to raise capital or cut burn—flag alerts whenever runway drops below 6 months.',
      deliverableTitle: 'Write `calcCashRunway(cashBalance, monthlyRevenue, monthlyExpenses)`',
      deliverablePrompt:
        'Compute `netBurn = monthlyExpenses - monthlyRevenue`. If `netBurn <= 0`, return `{ netBurn, runwayMonths: null, status: "PROFITABLE" }`. Otherwise compute `runwayMonths = Math.round((cashBalance / netBurn) * 10) / 10` and `status = runwayMonths < 6 ? "CRITICAL" : "HEALTHY"`.',
      acceptanceCriteria: [
        'Handles profitable (`netBurn <= 0`) businesses cleanly',
        'Computes runway months accurately to 1 decimal',
        'Flags `< 6` months runway as `CRITICAL`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 07 of 12 · Burn & Runway Alerting',
        diagram: {
          type: 'branch-decision',
          title: 'Cash Runway Decision Gate',
          caption: 'Calculate net monthly cash burn and evaluate whether cash reserves cover >= 6 months.',
          nodes: ['netBurn = Expenses - Rev', 'netBurn <= 0 -> PROFITABLE', 'Cash / netBurn < 6 -> CRITICAL'],
        },
        sections: [
          {
            heading: 'Net Burn Drives True Runway',
            explanation:
              'Spending `$100K/mo` while collecting `$60K/mo` means **Net Burn** is `$40K/mo`—so `$400K` cash lasts `10.0` months.',
          },
        ],
        liveExample: {
          title: 'Live Example: Runway Check',
          description: 'Compare profitable vs burning scenarios.',
          code: 'calcCashRunway(400000, 60000, 100000) // { netBurn: 40000, runwayMonths: 10, status: "HEALTHY" }',
          expectedOutput: 'Exact net burn and runway.',
        },
        commonMistake: {
          title: 'Dividing Cash by Gross Expenses While Ignoring Revenue',
          wrongWay: 'cashBalance / monthlyExpenses',
          rightWay: 'cashBalance / (monthlyExpenses - monthlyRevenue)',
          whyItHappens:
            'Collected monthly cash inflows offset gross operating outflow.',
        },
        tryItMission:
          'Implement `calcCashRunway` and test profitable, healthy, and critical cash reserves.',
      },
      knowledgeCheck: {
        question: 'With $300,000 cash in the bank, $70,000 monthly cash collections, and $120,000 monthly cash expenses, what is the company\'s Net Burn and Cash Runway?',
        options: [
          '$50,000/mo net burn and 6.0 months runway',
          '$120,000/mo net burn and 2.5 months runway',
          '$190,000/mo net burn and 1.5 months runway',
        ],
        correctIndex: 0,
        explanation: 'Net burn = $120K - $70K = $50K/mo; $300K / $50K = 6.0 months.',
      },
      hints: [
        'Handle `if (netBurn <= 0)` first so division never happens on zero or negative burn.',
      ],
      referenceSolution: `function calcCashRunway(cashBalance, monthlyRevenue, monthlyExpenses) {
  const netBurn = monthlyExpenses - monthlyRevenue;
  if (netBurn <= 0) {
    return { netBurn, runwayMonths: null, status: "PROFITABLE" };
  }
  const runwayMonths = Math.round((cashBalance / netBurn) * 10) / 10;
  return {
    netBurn,
    runwayMonths,
    status: runwayMonths < 6 ? "CRITICAL" : "HEALTHY",
  };
}`,
      starterCode: `function calcCashRunway(cashBalance, monthlyRevenue, monthlyExpenses) {
  // TODO: Return { netBurn, runwayMonths, status }
  return { netBurn: 0, runwayMonths: null, status: "PROFITABLE" };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes net burn, runway months, and CRITICAL/HEALTHY status',
          expression: 'calcCashRunway(400000, 60000, 100000).runwayMonths === 10 && calcCashRunway(400000, 60000, 100000).status === "HEALTHY" && calcCashRunway(150000, 50000, 100000).status === "CRITICAL"',
          expectedDescription: '10mo = HEALTHY; 3mo = CRITICAL',
        },
        {
          id: 't2',
          label: 'Handles cash-flow positive businesses cleanly',
          expression: 'calcCashRunway(200000, 110000, 90000).status === "PROFITABLE" && calcCashRunway(200000, 110000, 90000).runwayMonths === null',
          expectedDescription: 'Returns PROFITABLE with null runwayMonths',
        },
      ],
    },

    {
      id: 'fin-m8',
      number: '08',
      title: '3-Statement Model Linkages: Income, Balance & Cash Flow',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'deliverable',
      lessonSummary:
        'A true **3-Statement Financial Model** links the **Income Statement**, **Balance Sheet**, and **Cash Flow Statement** so every dollar of Net Income, non-cash Depreciation, CapEx, and Accounts Receivable reconciles cleanly (`Assets = Liabilities + Equity`).',
      keyConcepts: [
        'Adding back non-cash Depreciation to Net Income on the Cash Flow Statement',
        'Why rising Accounts Receivable (unpaid invoices) consumes cash even when revenue grows',
        'Linking Ending Cash directly onto the Balance Sheet',
      ],
      architectureNote:
        'Growing B2B companies often go cash-broke while profitable on paper because unpaid Net-60 invoices sit in Accounts Receivable.',
      deliverableTitle: 'Reconcile Net Income to Ending Operating Cash Flow',
      deliverablePrompt:
        'A SaaS vendor posts `$50,000` Net Income and `$10,000` Depreciation, while Accounts Receivable jumped by `$35,000` (customers haven\'t paid yet). Identify how Cash Flow adjusts for Depreciation and rising Receivables.',
      acceptanceCriteria: [
        'Adds back non-cash Depreciation (+10K) and subtracts rising Accounts Receivable (-35K)',
        'Links Ending Cash directly from Cash Flow onto Balance Sheet',
        'Maintains Balance Sheet equilibrium',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 08 of 12 · 3-Statement Reconciliation',
        diagram: {
          type: 'flow',
          title: 'How the 3 Financial Statements Connect',
          caption: 'Net Income flows into Cash Flow (adding non-cash Depreciation and subtracting unpaid Receivables growth), updating Balance Sheet Cash.',
          nodes: ['Income Statement (Net Income)', 'Cash Flow (+Depr - ΔAR)', 'Balance Sheet (Cash & Equity)'],
        },
        sections: [
          {
            heading: 'Accrual Profit vs Real Bank Cash',
            explanation:
              'Depreciation lowered accounting profit without spending cash today (add it back `+`). Meanwhile, `$35,000` more unpaid invoices (`+ΔAR`) means you booked revenue yet haven\'t collected cash yet (subtract it `-`). Net Operating Cash Flow = `$50K + $10K - $35K = $25K`.',
          },
        ],
        liveExample: {
          title: 'Live Example: Operating Cash Walk',
          description: 'Bridge accounting profit to bank cash.',
          code: 'Net Income: +$50,000\n+ Non-Cash Depreciation: +$10,000\n- Increase in Accounts Receivable: -$35,000\n= Operating Cash Flow: +$25,000',
          expectedOutput: 'Explains why bank cash trails accounting profit.',
        },
        commonMistake: {
          title: 'Adding Rising Accounts Receivable to Cash',
          wrongWay: 'Cash Flow = Net Income + Increase in Receivables',
          rightWay: 'Subtract increases in non-cash working capital assets (like Accounts Receivable).',
          whyItHappens:
            'Unpaid customer IOUs tie up cash until collected.',
        },
        tryItMission:
          'Select the proper Operating Cash adjustment and explain the 3-statement link.',
      },
      knowledgeCheck: {
        question: 'Why does an increase of $35,000 in Accounts Receivable reduce Operating Cash Flow relative to Net Income?',
        options: [
          'The revenue was recorded in Net Income on credit, yet customers have not paid cash into the bank yet',
          'Accounts Receivable is a non-cash depreciation charge',
          'Taxes double automatically when invoices are sent',
        ],
        correctIndex: 0,
        explanation: 'Uncollected invoices represent earned accrual revenue waiting to turn into bank cash.',
      },
      hints: [
        'Pick adding back `$10K` Depreciation and subtracting `$35K` rising Receivables = `$25K` Operating Cash Flow.',
        'Include `cash` and `balance` in your explanation.',
      ],
      referenceSolution: `1. Cash Reconciliation: Add back $10,000 non-cash Depreciation and subtract $35,000 Accounts Receivable increase = $25,000 Operating Cash Flow
2. 3-Statement Link: Net Income flows from the Income Statement into the Cash Flow Statement and Retained Earnings, while Ending Cash from the Cash Flow Statement updates the Cash asset line so the Balance Sheet balances cleanly.`,
      deliverableFields: [
        {
          id: 'ocf_bridge',
          label: 'Operating Cash Flow Adjustment',
          placeholder: 'Select bridge',
          type: 'select',
          options: [
            'Add back $10,000 non-cash Depreciation and subtract $35,000 Accounts Receivable increase = $25,000 Operating Cash',
            'Subtract Depreciation and add unpaid Accounts Receivable = $75,000 Operating Cash',
            'Ignore Cash Flow and copy Net Income onto the Balance Sheet as Cash',
          ],
          helperText: 'Pick the accurate cash-flow reconciliation.',
          validationRule: {
            exactOption: 'Add back $10,000 non-cash Depreciation and subtract $35,000 Accounts Receivable increase = $25,000 Operating Cash',
            errorMessage: 'Add back non-cash depreciation and subtract increases in unpaid receivables.',
          },
        },
        {
          id: 'statement_link',
          label: 'How Ending Cash Links to the Balance Sheet',
          placeholder: 'Explain Net Income -> Cash Flow -> Balance Sheet Cash reconciliation...',
          type: 'textarea',
          helperText: 'Mention `balance` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['balance'], errorMessage: 'Explain how Cash Flow updates the Balance Sheet.' },
        },
      ],
    },

    {
      id: 'fin-m9',
      number: '09',
      title: 'Discounted Cash Flow (NPV) Investment Evaluator',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'A dollar earned in 3 years is worth less than a dollar in hand today. Compute **Net Present Value (`NPV`)**: sum `cashFlow / Math.pow(1 + discountRate, year)` across future years minus `initialOutlay`—approving investments where `npv > 0`.',
      keyConcepts: [
        'Discounting future cash inflows by `(1 + WACC)^t`',
        'Subtracting Year-0 `initialOutlay` cleanly',
        'Approving capital projects strictly when `npv > 0`',
      ],
      architectureNote:
        'Unlike naive simple payback, NPV respects the time value of money and risk hurdle rates.',
      deliverableTitle: 'Write `calculateNpv(discountRate, initialOutlay, cashFlows)`',
      deliverablePrompt:
        'Given `cashFlows` for Years `1..N`, sum `cf / Math.pow(1 + discountRate, idx + 1)` and subtract `initialOutlay`. Return `{ npv: Math.round(rawNpv), invest: rawNpv > 0 }`.',
      acceptanceCriteria: [
        'Discounts Year 1 by `(1+r)^1`, Year 2 by `(1+r)^2`, etc.',
        'Subtracts Year-0 `initialOutlay` accurately',
        'Approves `invest: true` strictly when `npv > 0`',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 09 of 12 · Discounted Cash Flow NPV',
        diagram: {
          type: 'flow',
          title: 'Time-Value Discounting Pipeline',
          caption: 'Discount each future year back to today, sum present values, and subtract Year-0 cost.',
          nodes: ['Year t Cash / (1+r)^t', 'Sum Present Values', 'Minus Initial Outlay = NPV'],
        },
        sections: [
          {
            heading: 'Beware Off-By-One Year Indexes',
            explanation:
              'Array index `0` represents **Year 1** (`idx + 1`), NOT Year 0! Year 0 (`initialOutlay`) sits outside the loop un-discounted.',
          },
        ],
        liveExample: {
          title: 'Live Example: NPV Loop',
          description: 'Discount future inflows accurately.',
          code: 'let pv = 0;\ncashFlows.forEach((cf, idx) => {\n  pv += cf / Math.pow(1 + discountRate, idx + 1);\n});\nconst rawNpv = pv - initialOutlay;\nreturn { npv: Math.round(rawNpv), invest: rawNpv > 0 };',
          expectedOutput: 'Computes exact rounded NPV.',
        },
        commonMistake: {
          title: 'Discounting Year-0 Outlay or Forgetting `+ 1` on Array Index',
          wrongWay: 'Math.pow(1 + discountRate, idx)',
          rightWay: 'Math.pow(1 + discountRate, idx + 1)',
          whyItHappens:
            'Zero-based arrays start at 0 while Year-1 cash flows arrive 1 full year in the future.',
        },
        tryItMission:
          'Implement `calculateNpv` and pass all capital allocation checks.',
      },
      knowledgeCheck: {
        question: 'If a project passes an internal hurdle rate of 10% (`discountRate = 0.10`) with a positive NPV of +$14,200, what does that mean?',
        options: [
          'The project earns MORE than the required 10% return and creates $14,200 in present value',
          'The project loses money overall',
          'Discount rate should be ignored',
        ],
        correctIndex: 0,
        explanation: 'NPV > 0 indicates returns exceed the opportunity cost of capital.',
      },
      hints: [
        'Divide `cashFlows[i]` by `Math.pow(1 + discountRate, i + 1)`.',
      ],
      referenceSolution: `function calculateNpv(discountRate, initialOutlay, cashFlows) {
  let presentValue = 0;
  for (let i = 0; i < cashFlows.length; i++) {
    presentValue += cashFlows[i] / Math.pow(1 + discountRate, i + 1);
  }
  const rawNpv = presentValue - initialOutlay;
  return {
    npv: Math.round(rawNpv),
    invest: rawNpv > 0,
  };
}`,
      starterCode: `function calculateNpv(discountRate, initialOutlay, cashFlows) {
  // TODO: Discount each cashFlows[i] by (1 + discountRate)^(i + 1) and subtract initialOutlay
  return { npv: -initialOutlay, invest: false };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes accurate NPV and invest flag at 10% hurdle rate',
          expression: '(() => { const r = calculateNpv(0.1, 10000, [5000, 5000, 5000]); return r.npv === 2434 && r.invest === true; })()',
          expectedDescription: 'PV(5k×3 @10%) - 10k = +2,434',
        },
        {
          id: 't2',
          label: 'Rejects negative-NPV projects accurately',
          expression: '(() => { const r = calculateNpv(0.12, 10000, [3000, 3000, 3000]); return r.npv < 0 && r.invest === false; })()',
          expectedDescription: 'Negative NPV sets invest: false',
        },
      ],
    },

    {
      id: 'fin-m10',
      number: '10',
      title: 'Best / Base / Bear Sensitivity Scenario Matrix',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Single-point forecasts always look wrong in hindsight. Stress-test revenue across **Bear**, **Base**, and **Best** growth & churn assumptions using a clean scenario function `buildScenarioSummary(startingArr, scenarios)`.',
      keyConcepts: [
        'Testing simultaneous upside and downside driver shocks',
        'Computing `endingArr = Math.round(startingArr * (1 + s.growthRate - s.churnRate))`',
        'Presenting bounded decision bands to leadership',
      ],
      architectureNote:
        'Sensitivity analysis proves you understand which operating lever (churn vs expansion) moves outcomes most.',
      deliverableTitle: 'Build `buildScenarioSummary(startingArr, scenarios)`',
      deliverablePrompt:
        'Given `startingArr` and `scenarios` (`{ name, growthRate, churnRate }[]`), return an object mapping each `scenario.name` to `Math.round(startingArr * (1 + s.growthRate - s.churnRate))` plus `{ spread: best - bear }`.',
      acceptanceCriteria: [
        'Computes Net Retention adjusted ARR per scenario cleanly',
        'Includes `Bear`, `Base`, `Best` values and `spread = best - bear`',
        'Rounds integer dollars consistently',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 10 of 12 · 3-Scenario Sensitivity Table',
        diagram: {
          type: 'flow',
          title: 'Scenario Sensitivity Mapping',
          caption: 'Combine gross expansion and churn shocks into Bear, Base, and Best forecast bounds.',
          nodes: ['Bear Case (Low Growth / High Churn)', 'Base Operating Plan', 'Best Case & Spread'],
        },
        sections: [
          {
            heading: 'Net Growth Rate = Expansion - Churn',
            explanation:
              'Growing bookings `35%` while churning `15%` yields `20%` net ARR growth (`startingArr * 1.20`).',
          },
        ],
        liveExample: {
          title: 'Live Example: Scenario Table',
          description: 'Map Bear, Base, and Best bounds.',
          code: 'const result = {};\nfor (const s of scenarios) {\n  result[s.name] = Math.round(startingArr * (1 + s.growthRate - s.churnRate));\n}\nresult.spread = (result.Best ?? 0) - (result.Bear ?? 0);\nreturn result;',
          expectedOutput: 'Executive scenario summary with spread.',
        },
        commonMistake: {
          title: 'Ignoring Churn Inside Expansion Scenarios',
          wrongWay: 'startingArr * (1 + s.growthRate)',
          rightWay: 'startingArr * (1 + s.growthRate - s.churnRate)',
          whyItHappens:
            'Bear scenarios typically combine slower sales AND elevated customer churn.',
        },
        tryItMission:
          'Implement `buildScenarioSummary` and verify scenario values plus spread.',
      },
      knowledgeCheck: {
        question: 'If a $1.0M ARR business expects +30% new expansion and -10% churn in its Base scenario, what is its projected Base ending ARR?',
        options: ['$1,200,000', '$1,300,000', '$900,000'],
        correctIndex: 0,
        explanation: 'Net growth is +30% - 10% = +20%, yielding $1,000,000 × 1.20 = $1,200,000.',
      },
      hints: [
        'Assign `out[s.name] = Math.round(startingArr * (1 + s.growthRate - s.churnRate))` and compute `out.spread = out.Best - out.Bear`.',
      ],
      referenceSolution: `function buildScenarioSummary(startingArr, scenarios) {
  const out = {};
  for (const s of scenarios) {
    out[s.name] = Math.round(startingArr * (1 + s.growthRate - s.churnRate));
  }
  out.spread = (out.Best ?? 0) - (out.Bear ?? 0);
  return out;
}`,
      starterCode: `function buildScenarioSummary(startingArr, scenarios) {
  // TODO: Map each scenario name to ending ARR and compute spread = Best - Bear
  return { spread: 0 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes Bear, Base, Best ARR and exact spread cleanly',
          expression: '(() => { const res = buildScenarioSummary(1000000, [{ name: "Bear", growthRate: 0.15, churnRate: 0.15 }, { name: "Base", growthRate: 0.3, churnRate: 0.1 }, { name: "Best", growthRate: 0.45, churnRate: 0.05 }]); return res.Bear === 1000000 && res.Base === 1200000 && res.Best === 1400000 && res.spread === 400000; })()',
          expectedDescription: 'Bear 1.0M, Base 1.2M, Best 1.4M, Spread 400K',
        },
      ],
    },

    {
      id: 'fin-m11',
      number: '11',
      title: 'Model Hygiene: Eliminating Hardcodes & Broken Links',
      durationMinutes: 20,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'deliverable',
      lessonSummary:
        'Never bury hardcoded numbers like `=B4 * 0.18 + 4500` inside a formula cell! Separate **blue hardcoded Assumptions** on one Assumptions tab from **black dynamic Formulas** everywhere else so scenario toggles update the entire workbook cleanly.',
      keyConcepts: [
        'Color coding convention: Blue = hardcoded inputs, Black = same-sheet formulas, Green = cross-sheet links',
        'Banning buried magic constants inside operational formulas',
        'Adding automated Balance Sheet & Cash check rows (`Check = 0`)',
      ],
      architectureNote:
        'One buried `+ 4500` magic constant silently invalidates every board sensitivity table.',
      deliverableTitle: 'Audit & Fix a Fragile Financial Workbook',
      deliverablePrompt:
        'An analyst wrote `=D12 * 1.15 - 3200` directly across 24 monthly P&L columns and left zero balance-check row. Specify the modeling hygiene fixes required before the board meeting.',
      acceptanceCriteria: [
        'Extracts `1.15` and `3200` into dedicated blue Assumption cells referenced dynamically',
        'Establishes Balance Sheet `Assets - (Liabilities + Equity) = 0` check row',
        'Applies clean input vs formula color standards',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 11 of 12 · Audit-Proof Model Hygiene',
        diagram: {
          type: 'flow',
          title: 'Clean Input-Calculation-Output Separation',
          caption: 'Isolate drivers on one Assumptions section so formulas stay clean, auditable, and scenario-ready.',
          nodes: ['Blue Assumptions Tab', 'Black Dynamic Formulas', 'Zero-Balance Audit Row'],
        },
        sections: [
          {
            heading: 'One Source for Every Driver',
            explanation:
              'When growth rate (`15%`) and fixed offset (`$3,200`) live in labeled blue cells, changing a driver once updates all 24 forecast months immediately.',
          },
        ],
        liveExample: {
          title: 'Live Example: Formula Audit Fix',
          description: 'Replace buried constants with cell references.',
          code: 'Before: =D12 * 1.15 - 3200\nAfter:  =D12 * (1 + Assumptions!$C$4) - Assumptions!$C$5\nAudit:  =IF(ABS(Assets - (Liabilities + Equity)) < 0.01, "OK", "ERR")',
          expectedOutput: 'Zero buried magic numbers.',
        },
        commonMistake: {
          title: 'Editing 24 Columns Manually Before a Board Meeting',
          wrongWay: '"I’ll just Find-and-Replace `1.15` across 12 tabs at midnight!"',
          rightWay: '"Reference centralized blue Assumption cells and verify the Balance Check = 0."',
          whyItHappens:
            'Manual edits across tabs almost always miss 1 or 2 cells.',
        },
        tryItMission:
          'Select the model hygiene rule and specify your balance-check and assumption fixes.',
      },
      knowledgeCheck: {
        question: 'In institutional financial modeling color standards, what does blue text typically signify?',
        options: [
          'Hardcoded assumption inputs (while black marks dynamic formulas)',
          'Broken circular references',
          'Deleted cells',
        ],
        correctIndex: 0,
        explanation: 'Blue identifies editable driver inputs so reviewers never overwrite formulas accidentally.',
      },
      hints: [
        'Select extracting magic numbers into labeled Assumptions cells and adding a `Check = 0` audit row.',
        'Include `assumptions` or `balance` cleanly.',
      ],
      referenceSolution: `1. Hygiene Standard: Move hardcoded constants into labeled blue Assumption cells and link every formula dynamically with a Balance Sheet check row
2. Pre-Board Fix: Extract 1.15 and 3200 into a centralized Assumptions block (blue inputs), rewrite the 24 columns as dynamic cell references (black formulas), and add an automated Assets - (Liabilities + Equity) = 0 balance check row.`,
      deliverableFields: [
        {
          id: 'hygiene_rule',
          label: 'Mandatory Workbook Fix',
          placeholder: 'Select fix',
          type: 'select',
          options: [
            'Move hardcoded constants into labeled blue Assumption cells and link every formula dynamically with a balance check row',
            'Keep magic numbers inside formulas and hide errors in white font',
            'Paste static screenshots instead of formulas',
          ],
          helperText: 'Choose the institutional FP&A standard.',
          validationRule: {
            exactOption: 'Move hardcoded constants into labeled blue Assumption cells and link every formula dynamically with a balance check row',
            errorMessage: 'Separate blue assumptions from formulas and verify balance checks.',
          },
        },
        {
          id: 'audit_notes',
          label: 'Audit & Balance-Check Protocol',
          placeholder: 'Explain centralizing assumptions and adding a zero-balance check...',
          type: 'textarea',
          helperText: 'Include `assumptions` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['assumptions'], errorMessage: 'Reference moving constants into centralized assumptions.' },
        },
      ],
    },

    {
      id: 'fin-m12',
      number: '12',
      title: 'Final project: Simplified Linked Financial Model Workbook',
      durationMinutes: 180,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'rubric',
      lessonSummary:
        'Unite all 11 quantitative building blocks into a crisp **Simplified linked financial model workbook** covering Gross Margin & SUMIFS controls, SQL ledger pivots, ARR/LTV/Runway unit economics, and NPV + Scenario sensitivity + zero-hardcode hygiene.',
      keyConcepts: [
        'Connecting Gross Margin, SUMIFS variance, and SQL regional P&L pivots',
        'Framing ARR compounding, margin-adjusted LTV:CAC, and Net Burn runway',
        'Protecting capital via NPV hurdle checks, 3-scenario sensitivity, and clean assumptions',
      ],
      architectureNote:
        'Great FP&A leaders translate spreadsheet math into crisp capital allocation decisions executives act on.',
      deliverableTitle: 'Submit Your SaaS Financial Model Capstone',
      deliverablePrompt:
        'Author an executive FP&A Capstone Brief covering Margin/SUMIFS/SQL controls, ARR & LTV:CAC/Runway math, 3-Statement cash reconciliation & NPV, and Bear/Base/Best scenarios + model hygiene.',
      acceptanceCriteria: [
        'Covers Gross Margin safety, SUMIFS department variance, and SQL regional pivots',
        'Details compound ARR, margin-adjusted LTV:CAC payback, and Net Burn runway',
        'Explains 3-statement working-capital cash flow links and DCF NPV > 0 hurdles',
        'Includes Bear/Base/Best sensitivity bounds and assumption separation hygiene',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 12 of 12 · Complete SaaS FP&A Operating Model',
        diagram: {
          type: 'capstone-assembly',
          title: '3-Statement SaaS Financial Architecture',
          caption: 'Margin & Ledger Actuals -> SaaS Unit Economics & Runway -> NPV, Scenarios & Audit Hygiene.',
          nodes: ['Margin, SUMIFS & SQL Pivots', 'ARR, LTV:CAC & Cash Runway', '3-Statement, NPV & Scenarios'],
        },
        sections: [
          {
            heading: 'Boardroom Financial Precision',
            explanation:
              'Synthesize accounting rigor (`margin`, `sql`, `balance`, `npv`) with SaaS operating metrics (`arr`, `ltv`, `cac`, `runway`, `scenarios`, `assumptions`).',
          },
        ],
        liveExample: {
          title: 'Live Example: Structured FP&A Capstone',
          description: 'Addresses all 4 rubric pillars thoroughly.',
          code: '1. Actuals & Controls: Guarded Gross Margin %, SUMIFS variance flags, and SQL quarterly regional pivots.\n2. SaaS Unit Economics: Compounded MRR/ARR, gross-margin-adjusted LTV:CAC & payback, and Net Burn runway alerts.\n3. 3-Statement & Capital: Cash flow bridge (+Depr - ΔAR) to Balance Sheet and NPV > 0 capital hurdles.\n4. Scenarios & Hygiene: Bear/Base/Best sensitivity spread and centralized blue Assumption drivers.',
          expectedOutput: 'Audit-proof boardroom narrative.',
        },
        commonMistake: {
          title: 'Omitting Cash Flow or Unit Margin Adjustments',
          wrongWay: '"Revenue is going up so everything looks great!"',
          rightWay: 'Connect `margin`, `sql`, `ltv`, `runway`, `npv`, `scenarios`, and `assumptions`.',
          whyItHappens:
            'Boards drill straight into gross margin, cash collection lag, and downside sensitivity.',
        },
        tryItMission:
          'Draft your complete SaaS Financial Model Capstone covering all 4 criteria.',
      },
      hints: [
        'Include `margin`, `sql`, `ltv`, `runway`, `balance`, `npv`, `scenarios`, and `assumptions`.',
      ],
      referenceSolution: `1. Actuals, Margin & SQL Ledger Controls: Revenue models calculate zero-guarded Gross Margin % alongside tiered pricing brackets. Monthly department actuals reconcile through SUMIFS budget variance audits while multi-quarter regional ledgers roll up via reproducible SQL GROUP BY pivots.
2. SaaS Growth, LTV:CAC & Cash Runway: Subscriptions compound exponentially from starting MRR into ending ARR. Customer economics weight ARPU by gross margin to compute true LTV, >= 3x LTV:CAC ratios, and CAC payback months, paired with Net Burn cash runway tracking (< 6 months triggers critical alerts).
3. 3-Statement Linkages & NPV Hurdles: Accrual Net Income bridges to Operating Cash Flow by adding back non-cash Depreciation and subtracting rising unpaid Accounts Receivable before updating Balance Sheet Cash. New initiatives must deliver positive NPV (> 0) above our hurdle rate.
4. Scenario Sensitivity & Model Hygiene: Forecasts present Bear, Base, and Best ARR bounds with net retention spread, and isolate every driver inside blue Assumptions cells checked by a zero-balance audit row.`,
      knowledgeCheck: {
        question: 'Your model balances only because of an unexplained equity plug. What should you do?',
        options: ['Remove the plug, trace the broken link, and show balance/cash check rows at zero', 'Hide the plug in a blue assumption cell', 'Round until it looks balanced'],
        correctIndex: 0,
        explanation: 'A plug hides a broken linkage; check rows must prove the model balances.',
      },
      rubricCriteria: [
        {
          id: 'r1',
          criterion: 'Gross Margin Safety, SUMIFS Variance & SQL Ledger Pivots',
          weight: 25,
          targetDescription: 'Covers zero-guarded margin math, conditional budget variance, and SQL regional rollups',
          requiredKeywordHints: ['margin', 'sql'],
          minWordCount: 15,
        },
        {
          id: 'r2',
          criterion: 'ARR Compounding, Margin-Adjusted LTV:CAC & Runway Alerts',
          weight: 25,
          targetDescription: 'Details ARR growth, gross-margin LTV/payback, and Net Burn runway tracking',
          requiredKeywordHints: ['ltv', 'runway'],
          minWordCount: 15,
        },
        {
          id: 'r3',
          criterion: '3-Statement Working-Capital Reconciliation & DCF NPV',
          weight: 25,
          targetDescription: 'Explains cash flow receivables/depreciation bridge to Balance Sheet and NPV hurdles',
          requiredKeywordHints: ['balance', 'npv'],
          minWordCount: 15,
        },
        {
          id: 'r4',
          criterion: '3-Scenario Sensitivity Matrix & Blue-Assumption Hygiene',
          weight: 25,
          targetDescription: 'Presents Bear/Base/Best scenarios and eliminates buried formula hardcodes',
          requiredKeywordHints: ['scenarios', 'assumptions'],
          minWordCount: 15,
        },
      ],
    },
  ],
};
