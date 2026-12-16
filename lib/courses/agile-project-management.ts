import type { Course } from '../curriculum-types';

export const AGILE_PROJECT_MANAGEMENT_COURSE: Course = {
  id: 'agile-project-management',
  slug: 'agile-project-management',
  track: 'Design, Growth & Social',
  level: 'Beginner',
  title: 'Agile Project Management',
  subtitle:
    'Start from clear project charters and Waterfall vs Agile trade-offs, then build WBS task breakdowns, PERT & critical-path calculators, sprint velocity forecasters, RICE prioritization engines, risk reserves, and a SaaS Launch Playbook.',
  instructor: {
    name: 'Apex Academic Board',
    role: 'Curriculum Review Council',
    organization: 'Apex Academy',
  },
  thumbnailKey: 'ux-product',
  primaryMode: 'deliverable',
  primaryRuntime: 'js',
  capstoneTitle: 'Enterprise SaaS Launch & Agile Delivery Playbook',
  capstoneSummary:
    'Combine project charters, WBS scoping, PERT estimation, critical-path slack analysis, sprint velocity forecasting, RICE prioritization, risk buffers, and RACI governance into a repeatable delivery playbook.',
  capstoneDeliverables: [
    'Project Charter, scope boundaries, and iterative Agile/Scrum cadence specs',
    'Interactive PERT estimation, critical path, sprint velocity, RICE, and risk reserve calculators',
    'Testable User Stories, RACI stakeholder matrices, and root-cause retrospective action plans',
    'Enterprise SaaS Launch & Governance Final project assessed by structured self-check against the published rubric',
  ],
  outcomes: [
    'Define measurable project charters and defend against silent scope creep',
    'Calculate PERT three-point estimates, critical-path slack, and sprint forecasts in code',
    'Prioritize product backlogs objectively using RICE scoring and risk contingency math',
    'Lead high-trust stakeholder escalation, RACI alignment, and blameless retrospectives',
  ],
  modules: [
    {
      id: 'pm-m1',
      number: '01',
      title: 'Project Charters, Scope & Out-of-Scope Boundaries',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'deliverable',
      lessonSummary:
        'Projects rarely fail from slow typing—they fail when teams never agree on what "done" means. Start with a crisp **Project Charter** naming one measurable **Success KPI** and an explicit **Out-of-Scope** boundary to stop scope creep early.',
      keyConcepts: [
        'Anchoring kickoff on measurable outcomes instead of vague task lists',
        'Why listing what is OUT of scope saves schedules more than wishlists',
        'Baseline triangle: Scope, Timeline, and Budget trade-offs',
      ],
      architectureNote:
        'If everything added mid-sprint is treated as "tiny and free," deadlines quietly slip by months.',
      deliverableTitle: 'Write a Launch Charter & Out-of-Scope Guard',
      deliverablePrompt:
        'A VP asks your team to "make the customer onboarding portal better by Q3" and hints at adding live chat and mobile native apps later. Lock a measurable goal and an explicit out-of-scope clause.',
      acceptanceCriteria: [
        'Selects measurable onboarding completion KPI over vague goals',
        'Explicitly defers native mobile apps / live chat out of v1 scope',
        'Establishes clear launch criteria',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 01 of 12 · Charter & Scope Guard',
        diagram: {
          type: 'flow',
          title: 'Anatomy of a Defensible Project Charter',
          caption: 'Bind every project to a quantified goal, key deliverables, and explicit out-of-scope boundaries.',
          nodes: ['Quantified KPI Goal', 'In-Scope v1 Deliverables', 'Explicit Out-of-Scope'],
        },
        sections: [
          {
            heading: 'Saying "Not in v1" Saves Launches',
            explanation:
              'Good charters explicitly write down tempting features that belong in Phase 2 (`Out of Scope: Native iOS app and 24/7 live chat`). That protects the core deadline without sounding uncooperative.',
          },
        ],
        liveExample: {
          title: 'Live Example: Crisp Onboarding Charter',
          description: 'Quantified goal + clean out-of-scope fence.',
          code: 'Goal: Raise 7-day customer onboarding completion from 52% to 75% by Sep 30.\nIn Scope: 3-step checklist UI + automated welcome emails.\nOut of Scope: Native mobile apps and custom SSO integrations (deferred to Q4).',
          expectedOutput: 'Zero ambiguity at kickoff.',
        },
        commonMistake: {
          title: 'Kickoff Without an Out-of-Scope Section',
          wrongWay: '"Sure, we can probably squeeze in a mobile app too if we work weekends."',
          rightWay: '"Mobile apps are logged cleanly in Out of Scope for Phase 2 so v1 ships on time."',
          whyItHappens:
            'Unwritten exclusions become silent unpaid work later.',
        },
        tryItMission:
          'Select the measurable charter statement and draft your explicit out-of-scope boundary.',
      },
      knowledgeCheck: {
        question: 'What is the primary purpose of an Out-of-Scope list inside a Project Charter?',
        options: [
          'To create shared agreement on tempting features deferred out of the current release',
          'To hide project deadlines from executives',
          'To skip quality assurance testing',
        ],
        correctIndex: 0,
        explanation: 'Explicitly documenting exclusions prevents unplanned scope creep from derailing launch.',
      },
      hints: [
        'Pick the charter with concrete percentage targets and dates.',
        'Include `mobile` or `scope` in your exclusion boundary.',
      ],
      referenceSolution: `1. Charter Choice: Raise 7-day onboarding completion from 52% to 75% by Sep 30 via the 3-step web checklist
2. Out of Scope Boundary: Native mobile apps and live-chat widget integrations are explicitly out of scope for v1 and logged for the Q4 Phase 2 backlog.`,
      deliverableFields: [
        {
          id: 'charter_goal',
          label: 'Measurable Project Objective',
          placeholder: 'Select objective',
          type: 'select',
          options: [
            'Raise 7-day onboarding completion from 52% to 75% by Sep 30 via the 3-step web checklist',
            'Make onboarding feel much nicer whenever engineering finishes',
            'Launch every requested feature simultaneously with zero deadline',
          ],
          helperText: 'Choose the measurable KPI objective.',
          validationRule: {
            exactOption: 'Raise 7-day onboarding completion from 52% to 75% by Sep 30 via the 3-step web checklist',
            errorMessage: 'A charter needs a measurable KPI and target date.',
          },
        },
        {
          id: 'out_of_scope',
          label: 'Explicit Out-of-Scope Statement',
          placeholder: 'State which requests (e.g., native mobile apps, live chat) are deferred out of v1 scope...',
          type: 'textarea',
          helperText: 'Mention `scope` or `mobile` (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['scope'], errorMessage: 'Explicitly state what is out of scope for v1.' },
        },
      ],
    },

    {
      id: 'pm-m2',
      number: '02',
      title: 'Waterfall vs Agile & Choosing the Right Cadence',
      durationMinutes: 20,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'deliverable',
      lessonSummary:
        'Waterfall works great for fixed physical construction where blueprints never change; **Agile (Scrum/Kanban)** shines in software and business launches where customer feedback reshapes priorities every 2 weeks.',
      keyConcepts: [
        'Predictive Waterfall vs Iterative Agile delivery loops',
        'Scrum 2-week sprints for planned product milestones vs Kanban continuous flow for support queues',
        'Shipping usable increments early to cut technical & market risk',
      ],
      architectureNote:
        'Choosing Scrum for a reactive IT ticket desk creates useless ceremony; choosing Waterfall for a new AI product guarantees building the wrong thing slowly.',
      deliverableTitle: 'Match Delivery Methodology to Real Workloads',
      deliverablePrompt:
        'A team is building a brand-new B2B self-serve billing portal where customer pricing feedback arrives weekly. Select the ideal framework and justify iterative increments.',
      acceptanceCriteria: [
        'Recommends Agile / 2-week Scrum sprints for high-uncertainty product delivery',
        'Explains early user feedback loops reducing rework risk',
        'Contrasts against rigid Waterfall phases',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 02 of 12 · Agile vs Waterfall Fit',
        diagram: {
          type: 'loop-cycle',
          title: '2-Week Iterative Sprint Loop',
          caption: 'Plan small -> Build usable increment -> Demo to real users -> Adapt next sprint.',
          nodes: ['Sprint Plan', 'Build & Test', 'Review & Adapt'],
        },
        sections: [
          {
            heading: 'Match Cadence to Uncertainty',
            explanation:
              'When requirements are fixed and regulated (building a bridge), sequential **Waterfall** works. When customer behavior evolves fast (SaaS products), **2-week Scrum sprints** catch misalignments after 10 days instead of 9 months.',
          },
        ],
        liveExample: {
          title: 'Live Example: Methodology Selection',
          description: 'Align framework to rate of change.',
          code: 'Fixed Bridge Blueprint -> Waterfall\nReactive Support Queue -> Kanban (WIP limits)\nEvolving SaaS Billing Portal -> Scrum (2-week increments + user demos)',
          expectedOutput: 'Zero ceremony mismatch.',
        },
        commonMistake: {
          title: 'Doing "Water-Scrum-Fall"',
          wrongWay: '"We hold daily standups, but we won’t show users anything until Month 8."',
          rightWay: '"Ship a testable slice every 2 weeks so feedback shapes Sprint 2."',
          whyItHappens:
            'Standups without real user demos lose the core feedback benefit of Agile.',
        },
        tryItMission:
          'Pick the fitting Agile framework for the evolving billing portal and summarize why.',
      },
      knowledgeCheck: {
        question: 'Which framework best fits an ongoing IT support & bug queue where urgent tickets arrive unpredictably?',
        options: [
          'Kanban continuous flow with Work-In-Progress (WIP) limits',
          'A 12-month rigid Waterfall Gantt chart',
          'Waiting 6 months before triaging tickets',
        ],
        correctIndex: 0,
        explanation: 'Kanban handles continuous, unpredictable streams cleanly via explicit WIP limits.',
      },
      hints: [
        'Pick 2-week Scrum sprints for evolving SaaS product development.',
        'Include `feedback` in your justification.',
      ],
      referenceSolution: `1. Selected Methodology: Agile Scrum with 2-week shippable increments and stakeholder sprint reviews
2. Rationale: Because pricing and checkout requirements evolve from live customer feedback, short 2-week increments let the team validate assumptions early and adjust without discarding months of Waterfall work.`,
      deliverableFields: [
        {
          id: 'methodology',
          label: 'Best Methodology for Evolving SaaS Billing',
          placeholder: 'Select methodology',
          type: 'select',
          options: [
            'Agile Scrum with 2-week shippable increments and stakeholder sprint reviews',
            'Rigid 9-month Waterfall with zero demos until final launch',
            'Ad-hoc coding with no planning or reviews',
          ],
          helperText: 'Select the best cadence for evolving product discovery.',
          validationRule: {
            exactOption: 'Agile Scrum with 2-week shippable increments and stakeholder sprint reviews',
            errorMessage: 'Evolving customer requirements benefit from short Scrum increments.',
          },
        },
        {
          id: 'cadence_rationale',
          label: 'Why Iterative Feedback Matters Here',
          placeholder: 'Explain how 2-week demos surface customer feedback early...',
          type: 'textarea',
          helperText: 'Mention `feedback` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['feedback'], errorMessage: 'Explain how early user feedback reduces rework risk.' },
        },
      ],
    },

    {
      id: 'pm-m3',
      number: '03',
      title: 'Work Breakdown Structure (WBS) & Right-Sizing Tasks',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 1 · Basics',
      mode: 'deliverable',
      lessonSummary:
        'A ticket labeled `"Build Billing"` is guaranteed to stall because nobody knows how big it is. Break epics down via a **Work Breakdown Structure (WBS)** into concrete 1–3 day work packages.',
      keyConcepts: [
        'Splitting opaque 3-week epics into verifiable 1–3 day tasks',
        'Writing noun/verb deliverables with clear owners',
        'Surfacing hidden dependencies during breakdown',
      ],
      architectureNote:
        'Small, well-defined tasks expose bottlenecks on Day 2 instead of Day 20.',
      deliverableTitle: 'Decompose an Opaque Epic Into Actionable WBS Tasks',
      deliverablePrompt:
        'Replace a vague `"Launch Stripe Checkout (20 days)"` task with 3+ concrete 1–3 day WBS deliverables covering schema/API, UI form, and webhook testing.',
      acceptanceCriteria: [
        'Breaks work into discrete deliverables <= 3 days each',
        'Covers backend/webhook, frontend UI, and QA test verification',
        'Eliminates multi-week vague monolith tasks',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 03 of 12 · Work Breakdown Structure',
        diagram: {
          type: 'flow',
          title: 'Epic -> Deliverable WBS Decomposition',
          caption: 'Split large initiatives until every work package takes 1–3 days and has an objective verification test.',
          nodes: ['Epic: Stripe Checkout', '1. API & Webhook (2d)', '2. Checkout UI & E2E QA (2d)'],
        },
        sections: [
          {
            heading: 'The 3-Day Rule',
            explanation:
              'If a task takes more than 3 days, it hides unknowns. Split `"Build Checkout"` into testable slices like *"Create Checkout Session API endpoint (2d)"* and *"Wire webhook signature verification + test suite (2d)"*.',
          },
        ],
        liveExample: {
          title: 'Live Example: Crisp WBS Breakdown',
          description: 'Actionable sub-deliverables.',
          code: '1.1 Define invoice table & Stripe session API (2 days)\n1.2 Build responsive payment form & error states (2 days)\n1.3 Verify webhook idempotency & staging E2E run (1 day)',
          expectedOutput: 'Predictable daily progress tracking.',
        },
        commonMistake: {
          title: 'Leaving 3-Week Tasks Unsplit on the Board',
          wrongWay: '"Task: Build Entire Payment System — 15 days — Status: In Progress"',
          rightWay: 'Split into 1–3 day deliverables with distinct owners and tests.',
          whyItHappens:
            'A task stays "90% done" for weeks when blockers hide inside one giant ticket.',
        },
        tryItMission:
          'Select the proper WBS rule and write your 3-part Stripe Checkout breakdown.',
      },
      knowledgeCheck: {
        question: 'Why do experienced project managers split 15-day tasks into 1–3 day WBS deliverables?',
        options: [
          'Smaller tasks uncover hidden blockers early and give accurate daily progress visibility',
          'Smaller tasks automatically reduce cloud hosting bills',
          'Jira prohibits tasks with fewer than 50 words',
        ],
        correctIndex: 0,
        explanation: 'Granular deliverables expose dependencies early and eliminate "90% done forever" illusions.',
      },
      hints: [
        'Choose the 1–3 day verifiable deliverable rule.',
        'Include `webhook` or `test` in your 3-step WBS breakdown.',
      ],
      referenceSolution: `1. WBS Standard: Break epics into independent 1–3 day deliverables with clear owners and completion checks
2. Checkout Breakdown:
- 1.1 Create checkout session REST endpoint (2d)
- 1.2 Build checkout UI with validation & loading states (2d)
- 1.3 Implement Stripe webhook handler & automated E2E payment tests (2d)`,
      deliverableFields: [
        {
          id: 'wbs_rule',
          label: 'Healthy WBS Granularity Rule',
          placeholder: 'Select rule',
          type: 'select',
          options: [
            'Break epics into independent 1–3 day deliverables with clear owners and completion checks',
            'Keep one 6-week mega-ticket per engineer to save typing',
            'Estimate everything in months only',
          ],
          helperText: 'Pick the proven WBS task sizing standard.',
          validationRule: {
            exactOption: 'Break epics into independent 1–3 day deliverables with clear owners and completion checks',
            errorMessage: 'Target 1–3 day verifiable deliverables.',
          },
        },
        {
          id: 'wbs_tasks',
          label: '3-Part Stripe Checkout WBS',
          placeholder: 'List 3 deliverables (API, UI, webhook/QA tests) with day estimates...',
          type: 'textarea',
          helperText: 'Include `webhook` in your breakdown (30+ chars).',
          validationRule: { minLength: 30, mustContain: ['webhook'], errorMessage: 'Include webhook verification/testing in your breakdown.' },
        },
      ],
    },

    {
      id: 'pm-m4',
      number: '04',
      title: 'PERT Three-Point Estimation Calculator',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Single-number guesses (`"5 days"`) fail because teams quote best-case wishes while executives treat them as guarantees. Use **PERT Three-Point Estimation**—combining **Optimistic (`O`)**, **Most Likely (`M`)**, and **Pessimistic (`P`)**—via `(O + 4M + P) / 6`.',
      keyConcepts: [
        'Weighted PERT expected duration `(O + 4*M + P) / 6`',
        'Computing standard deviation `(P - O) / 6` to measure schedule uncertainty',
        'Rounding forecasts cleanly for executive reporting',
      ],
      architectureNote:
        'PERT mathematically accounts for the long tail of integration delays instead of anchoring on wishful optimism.',
      deliverableTitle: 'Build `calculatePert(optimistic, likely, pessimistic)`',
      deliverablePrompt:
        'Implement `calculatePert(o, m, p)` returning `{ expected, stdDev }` rounded to 1 decimal place (`Math.round(val * 10) / 10`), where `expected = (o + 4 * m + p) / 6` and `stdDev = (p - o) / 6`.',
      acceptanceCriteria: [
        'Computes weighted expected days accurately',
        'Computes standard deviation spread `(p - o) / 6`',
        'Rounds both outputs cleanly to 1 decimal place',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 04 of 12 · Three-Point PERT Math',
        diagram: {
          type: 'flow',
          title: 'PERT Weighted Estimation',
          caption: 'Give 4x weight to the realistic middle case while preserving asymmetric worst-case risk.',
          nodes: ['Optimistic (O) + 4×Likely (M) + Pessimistic (P)', 'Divide by 6', 'Expected Days ± StdDev'],
        },
        sections: [
          {
            heading: 'Why Pessimistic Matters',
            explanation:
              'Software delays are skewed right: a 4-day task rarely finishes in 1 day, yet can easily hit 12 days when third-party APIs break. `(O + 4M + P) / 6` captures that asymmetry cleanly.',
            codeLanguage: 'javascript',
            codeSnippet: 'const expected = Math.round(((o + 4 * m + p) / 6) * 10) / 10;\nconst stdDev = Math.round(((p - o) / 6) * 10) / 10;',
          },
        ],
        liveExample: {
          title: 'Live Example: PERT Formula',
          description: 'Test with O=2, M=5, P=14.',
          code: 'function calculatePert(o, m, p) {\n  const expected = Math.round(((o + 4 * m + p) / 6) * 10) / 10;\n  const stdDev = Math.round(((p - o) / 6) * 10) / 10;\n  return { expected, stdDev };\n}',
          expectedOutput: '{ expected: 6, stdDev: 2 }',
        },
        commonMistake: {
          title: 'Using Plain Average `(O + M + P) / 3`',
          wrongWay: '(o + m + p) / 3',
          rightWay: '(o + 4 * m + p) / 6',
          whyItHappens:
            'PERT weights the most likely estimate 4× higher than extremes.',
        },
        tryItMission:
          'Complete `calculatePert(o, m, p)` and verify against both optimistic and skewed tasks.',
      },
      knowledgeCheck: {
        question: 'In PERT estimation `(O + 4M + P) / 6`, why is Most Likely (M) multiplied by 4?',
        options: [
          'To center the forecast around the realistic norm while still reflecting tail risks',
          'To arbitrarily inflate engineering budgets by 400%',
          'Because sprints always last 4 days',
        ],
        correctIndex: 0,
        explanation: 'Beta-distribution weighting gives the likely mode 4× weight relative to extreme endpoints.',
      },
      hints: [
        'Use `(o + 4 * m + p) / 6` for expected days.',
        'Round to 1 decimal using `Math.round(x * 10) / 10`.',
      ],
      referenceSolution: `function calculatePert(o, m, p) {
  const expected = Math.round(((o + 4 * m + p) / 6) * 10) / 10;
  const stdDev = Math.round(((p - o) / 6) * 10) / 10;
  return { expected, stdDev };
}`,
      starterCode: `function calculatePert(o, m, p) {
  // TODO: Return { expected, stdDev } rounded to 1 decimal place
  return { expected: m, stdDev: 0 };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes O=2, M=5, P=14 cleanly as expected: 6, stdDev: 2',
          expression: 'calculatePert(2, 5, 14).expected === 6 && calculatePert(2, 5, 14).stdDev === 2',
          expectedDescription: 'Matches PERT formula accurately',
        },
        {
          id: 't2',
          label: 'Rounds fractional outputs to 1 decimal place',
          expression: 'calculatePert(3, 6, 11).expected === 6.3 && calculatePert(3, 6, 11).stdDev === 1.3',
          expectedDescription: 'Returns expected 6.3 and stdDev 1.3',
        },
      ],
    },

    {
      id: 'pm-m5',
      number: '05',
      title: 'Critical Path & Dependency Slack Calculator',
      durationMinutes: 30,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Not all delays push back launch day. Tasks on the **Critical Path** have **zero slack**—any 1-day slip delays the entire launch—while parallel tracks carry positive slack.',
      keyConcepts: [
        'Identifying longest dependent chain across project tracks',
        'Computing `slack = totalProjectDays - trackDays`',
        'Focusing management attention on zero-slack bottlenecks',
      ],
      architectureNote:
        'Adding engineers to a track with 5 days of slack will not speed up launch day by even 1 hour.',
      deliverableTitle: 'Implement `analyzeCriticalTracks(tracks)`',
      deliverablePrompt:
        'Given `tracks` (array of `{ name, durations: number[] }`), compute each track total, find the max `projectDays`, and return `{ projectDays, criticalTrack, slackByTrack }` where `slackByTrack[name] = projectDays - trackTotal`.',
      acceptanceCriteria: [
        'Sums task durations for each parallel dependency track',
        'Identifies `projectDays` and `criticalTrack` (0 slack)',
        'Computes exact positive slack on non-critical tracks',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 05 of 12 · Critical Path & Slack',
        diagram: {
          type: 'flow',
          title: 'Parallel Tracks & Critical Bottleneck',
          caption: 'The longest dependency chain sets launch duration; shorter parallel tracks get schedule slack.',
          nodes: ['Backend Track (14d · Slack 0d)', 'Design Track (9d · Slack 5d)', 'Launch Day = 14d'],
        },
        sections: [
          {
            heading: 'Where Expediting Actually Pays Off',
            explanation:
              'Sum each track\'s tasks. The longest total (`max`) is the **Critical Path**. Every other track has `slack = projectDays - sum`.',
          },
        ],
        liveExample: {
          title: 'Live Example: Track Slack Calculation',
          description: 'Compare parallel workstream durations.',
          code: 'const totals = tracks.map(t => ({ name: t.name, total: t.durations.reduce((a, b) => a + b, 0) }));\nconst projectDays = Math.max(...totals.map(t => t.total));',
          expectedOutput: 'Finds critical bottleneck and exact slack per workstream.',
        },
        commonMistake: {
          title: 'Summing Parallel Tracks Together',
          wrongWay: 'Adding Backend (14d) + Design (9d) = 23d when both run in parallel.',
          rightWay: 'Launch takes `Math.max(14, 9) = 14` days; Design has `5` days of slack.',
          whyItHappens:
            'Parallel tracks overlap in calendar time.',
        },
        tryItMission:
          'Implement `analyzeCriticalTracks(tracks)` and pass all test assertions.',
      },
      knowledgeCheck: {
        question: 'If Track A takes 12 days and parallel Track B takes 7 days, how much schedule slack does Track B have?',
        options: [
          '5 days of slack',
          '19 days of slack',
          '0 days of slack',
        ],
        correctIndex: 0,
        explanation: 'Track B finishes 5 days ahead of Track A, giving it 5 days of slack.',
      },
      hints: [
        'Sum `durations` per track with `.reduce((a, b) => a + b, 0)`.',
        'Pick `criticalTrack` matching `projectDays` and set `slackByTrack[t.name] = projectDays - t.total`.',
      ],
      referenceSolution: `function analyzeCriticalTracks(tracks) {
  const totals = tracks.map((t) => ({
    name: t.name,
    total: t.durations.reduce((sum, d) => sum + d, 0),
  }));
  const projectDays = Math.max(...totals.map((t) => t.total));
  const criticalTrack = totals.find((t) => t.total === projectDays)?.name ?? "";
  const slackByTrack = {};
  for (const t of totals) {
    slackByTrack[t.name] = projectDays - t.total;
  }
  return { projectDays, criticalTrack, slackByTrack };
}`,
      starterCode: `function analyzeCriticalTracks(tracks) {
  // TODO: Compute total per track, projectDays, criticalTrack, and slackByTrack
  return { projectDays: 0, criticalTrack: "", slackByTrack: {} };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Identifies critical track and projectDays',
          expression: '(() => { const res = analyzeCriticalTracks([{ name: "API", durations: [4, 6, 4] }, { name: "Brand", durations: [3, 5] }]); return res.projectDays === 14 && res.criticalTrack === "API"; })()',
          expectedDescription: 'API track (14d) drives launch',
        },
        {
          id: 't2',
          label: 'Calculates exact slack for parallel tracks',
          expression: '(() => { const res = analyzeCriticalTracks([{ name: "API", durations: [4, 6, 4] }, { name: "Brand", durations: [3, 5] }]); return res.slackByTrack.API === 0 && res.slackByTrack.Brand === 6; })()',
          expectedDescription: 'API slack = 0, Brand slack = 6',
        },
      ],
    },

    {
      id: 'pm-m6',
      number: '06',
      title: 'Sprint Velocity & Capacity Forecasting',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 2 · Core skills',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Stop promising release dates based on gut feel. Compute your team\'s **rolling average Sprint Velocity** from recent finished sprints and forecast total sprints needed (`Math.ceil(remainingPoints / avgVelocity)`).',
      keyConcepts: [
        'Using completed story points—never "almost done" points—for velocity',
        'Computing rolling average velocity across historical sprints',
        'Rounding fractional sprints up with `Math.ceil` for realistic commitment dates',
      ],
      architectureNote:
        'Empirical velocity turns contentious deadline debates into transparent math.',
      deliverableTitle: 'Build `forecastDeliverySprints(remainingPoints, history)`',
      deliverablePrompt:
        'Implement `forecastDeliverySprints(remainingPoints, history)` computing `avgVelocity` (rounded to 1 decimal) and `sprintsNeeded = Math.ceil(remainingPoints / avgVelocity)`. Throw or return `null` if average velocity <= 0.',
      acceptanceCriteria: [
        'Computes empirical average velocity from `history` array',
        'Rounds `sprintsNeeded` upward with `Math.ceil`',
        'Handles zero velocity gracefully without dividing by zero',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 06 of 12 · Empirical Sprint Forecast',
        diagram: {
          type: 'flow',
          title: 'Data-Driven Release Forecasting',
          caption: 'Use completed past sprint points to predict remaining sprints honestly.',
          nodes: ['Past Sprint Points', 'Avg Velocity', 'Math.ceil(Backlog / Velocity)'],
        },
        sections: [
          {
            heading: 'Why Rounding Down Breaks Trust',
            explanation:
              'If 70 backlog points remain and your team finishes 22 points per sprint (`3.18` sprints), promising delivery in 3 sprints guarantees missing Sprint 3. Always round up to `4` sprints.',
          },
        ],
        liveExample: {
          title: 'Live Example: Velocity Math',
          description: 'Compute empirical sprint forecast.',
          code: 'const rawAvg = history.reduce((a, b) => a + b, 0) / history.length;\nconst avgVelocity = Math.round(rawAvg * 10) / 10;\nconst sprintsNeeded = Math.ceil(remainingPoints / rawAvg);',
          expectedOutput: 'Predicts accurate sprint count.',
        },
        commonMistake: {
          title: 'Counting Incomplete Tickets in Velocity',
          wrongWay: 'Adding half-finished tickets into velocity.',
          rightWay: 'Count only tickets meeting Definition of Done.',
          whyItHappens:
            'Counting partial work artificially inflates velocity and creates chronic sprint rollover.',
        },
        tryItMission:
          'Implement `forecastDeliverySprints` cleanly and verify all assertions.',
      },
      knowledgeCheck: {
        question: 'If a backlog has 65 story points remaining and average completed sprint velocity is 20 points, how many full sprints should you commit?',
        options: ['4 sprints', '3 sprints', '2 sprints'],
        correctIndex: 0,
        explanation: '65 / 20 = 3.25 sprints, which requires 4 sprints to complete cleanly.',
      },
      hints: [
        'Check `if (!history.length) return null;` and check `rawAvg <= 0`.',
        'Return `{ avgVelocity, sprintsNeeded }`.',
      ],
      referenceSolution: `function forecastDeliverySprints(remainingPoints, history) {
  if (!history || history.length === 0) return null;
  const rawAvg = history.reduce((a, b) => a + b, 0) / history.length;
  if (rawAvg <= 0) return null;
  return {
    avgVelocity: Math.round(rawAvg * 10) / 10,
    sprintsNeeded: Math.ceil(remainingPoints / rawAvg),
  };
}`,
      starterCode: `function forecastDeliverySprints(remainingPoints, history) {
  // TODO: Return { avgVelocity, sprintsNeeded } or null if velocity <= 0
  return null;
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes average velocity and rounds sprints upward',
          expression: '(() => { const f = forecastDeliverySprints(70, [20, 24, 22]); return f.avgVelocity === 22 && f.sprintsNeeded === 4; })()',
          expectedDescription: '70 / 22 = 3.18 -> 4 sprints',
        },
        {
          id: 't2',
          label: 'Handles empty or zero history safely',
          expression: 'forecastDeliverySprints(40, []) === null && forecastDeliverySprints(40, [0, 0]) === null',
          expectedDescription: 'Returns null without NaN/Infinity',
        },
      ],
    },

    {
      id: 'pm-m7',
      number: '07',
      title: 'User Stories, Acceptance Criteria & Definition of Done',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'deliverable',
      lessonSummary:
        'Ambiguous requirements cause back-and-forth QA rejections. Pair every **User Story** (`As a [role], I want [action], so that [benefit]`) with concrete **Given / When / Then Acceptance Criteria**.',
      keyConcepts: [
        'Framing feature requests around user outcomes instead of implementation guesses',
        'Writing testable Given/When/Then acceptance criteria',
        'Team-wide Definition of Done (tests, docs, accessibility)',
      ],
      architectureNote:
        'Testable acceptance criteria eliminate subjective arguments during Sprint Review.',
      deliverableTitle: 'Write a Testable Password Reset User Story',
      deliverablePrompt:
        'Convert `"Add forgot password"` into a crisp User Story with Given/When/Then acceptance criteria covering link expiration and confirmation feedback.',
      acceptanceCriteria: [
        'Follows As a / I want / So that user-value format',
        'Includes Given / When / Then testable conditions',
        'Specifies security expiration or validation feedback',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 07 of 12 · Testable User Stories',
        diagram: {
          type: 'flow',
          title: 'Story -> Acceptance Criteria -> Done',
          caption: 'Align PM, Design, Engineering, and QA before coding begins.',
          nodes: ['As a / I want / So that', 'Given / When / Then AC', 'Definition of Done'],
        },
        sections: [
          {
            heading: 'Testable Edge Cases Upfront',
            explanation:
              'Stating `"Given a reset link older than 15 minutes, When the user clicks it, Then show an expired-link error and resend button"` prevents guesswork in both engineering and QA.',
          },
        ],
        liveExample: {
          title: 'Live Example: Crisp User Story + AC',
          description: 'Structured requirement format.',
          code: 'Story: As a locked-out learner, I want a 15-minute password reset email link so that I can recover my account securely.\nAC: Given a valid email, When submitted, Then send a single-use 15m link; Given an expired token, Then block reset and prompt resend.',
          expectedOutput: 'Unambiguous engineer + QA contract.',
        },
        commonMistake: {
          title: 'Writing Tech Implementation Without User Value',
          wrongWay: '"Story: Add POST /reset endpoint and column token_hash."',
          rightWay: 'Pair user outcome (`As a... so that...`) with testable `Given/When/Then` conditions.',
          whyItHappens:
            'Without context, teams build endpoints that miss error handling or user messaging.',
        },
        tryItMission:
          'Write the User Story and Given/When/Then acceptance criteria cleanly.',
      },
      knowledgeCheck: {
        question: 'What distinguishes Acceptance Criteria from a team\'s Definition of Done (DoD)?',
        options: [
          'Acceptance Criteria test one specific story; Definition of Done is the shared quality bar for every story',
          'Definition of Done only applies once per year',
          'Acceptance Criteria replace unit testing completely',
        ],
        correctIndex: 0,
        explanation: 'AC covers story-specific behavior while DoD enforces universal code/test/review standards.',
      },
      hints: [
        'Use `"As a"` and `"so that"` in the story.',
        'Include `"given"` and `"then"` in acceptance criteria.',
      ],
      referenceSolution: `1. User Story: As a registered learner who forgot my password, I want to request a time-limited reset link so that I can regain access securely.
2. Acceptance Criteria: Given a registered email, When I submit Reset Password, Then send a single-use link expiring in 15 minutes. Given an expired link, When clicked, Then reject the update and show a resend button.`,
      deliverableFields: [
        {
          id: 'user_story',
          label: 'User Story (As a / I want / So that)',
          placeholder: 'As a ..., I want ..., so that ...',
          type: 'textarea',
          helperText: 'Use `As a` and `so that` structure (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['so that'], errorMessage: 'Include the "so that [value]" clause.' },
        },
        {
          id: 'acceptance_criteria',
          label: 'Given / When / Then Acceptance Criteria',
          placeholder: 'Given ..., When ..., Then ... (include expiration/validation)',
          type: 'textarea',
          helperText: 'Include `given` and `then` (30+ chars).',
          validationRule: { minLength: 30, mustContain: ['given', 'then'], errorMessage: 'Write testable Given / When / Then criteria.' },
        },
      ],
    },

    {
      id: 'pm-m8',
      number: '08',
      title: 'RICE Backlog Prioritization Engine',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'When Sales, Support, and Design all shout "mine is P0!", replace loudest-voice politics with **RICE scoring**: `(Reach * Impact * Confidence) / Effort`. Rank backlog items objectively by value per engineering week.',
      keyConcepts: [
        'Balancing Reach and Impact against Confidence (0–1) and Effort (weeks)',
        'Sorting roadmaps descending by RICE score',
        'Preventing low-value high-effort pet projects from starving high-ROI fixes',
      ],
      architectureNote:
        'Objective prioritization lets stakeholders argue over inputs (`Reach` or `Confidence`) rather than personalities.',
      deliverableTitle: 'Build `rankBacklogByRice(features)`',
      deliverablePrompt:
        'Given `features` (`{ name, reach, impact, confidence, effort }`), compute `score = Math.round(((reach * impact * confidence) / effort) * 10) / 10` for each item and return the array sorted descending by `score`.',
      acceptanceCriteria: [
        'Computes RICE formula accurately',
        'Sorts items from highest RICE score to lowest without mutating input',
        'Rounds score cleanly to 1 decimal place',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 08 of 12 · Objective RICE Scoring',
        diagram: {
          type: 'flow',
          title: 'RICE Prioritization Formula',
          caption: 'Divide expected impact by engineering effort so high-leverage wins rise to the top.',
          nodes: ['Reach × Impact × Confidence', 'Divide by Effort (Weeks)', 'Sort Descending by Score'],
        },
        sections: [
          {
            heading: 'Respect Effort as the Denominator',
            explanation:
              'A small 1-week onboarding fix reaching 2,000 users often outscores a 12-week custom enterprise widget reaching 40 users.',
            codeLanguage: 'javascript',
            codeSnippet: 'const score = Math.round(((f.reach * f.impact * f.confidence) / f.effort) * 10) / 10;',
          },
        ],
        liveExample: {
          title: 'Live Example: Non-Mutating RICE Sort',
          description: 'Map and sort features descending.',
          code: 'return features\n  .map(f => ({ ...f, score: Math.round(((f.reach * f.impact * f.confidence) / f.effort) * 10) / 10 }))\n  .sort((a, b) => b.score - a.score);',
          expectedOutput: 'Ranks high-ROI features first cleanly.',
        },
        commonMistake: {
          title: 'Mutating the Original Input Array With `.sort()`',
          wrongWay: 'features.sort(...)',
          rightWay: '[...features].map(...).sort(...)',
          whyItHappens:
            '`.map()` returns a fresh array so sorting never mutates caller state.',
        },
        tryItMission:
          'Complete `rankBacklogByRice(features)` and pass all test cases.',
      },
      knowledgeCheck: {
        question: 'In RICE scoring, what happens to a feature\'s priority score if engineering Effort triples while Reach and Impact stay constant?',
        options: [
          'The RICE score drops to one-third of its previous value',
          'The RICE score triples',
          'Effort has no effect on RICE score',
        ],
        correctIndex: 0,
        explanation: 'Because Effort is the denominator, tripling Effort cuts value-per-week by two-thirds.',
      },
      hints: [
        'Map each item adding `score: Math.round(((f.reach * f.impact * f.confidence) / f.effort) * 10) / 10`.',
        'Sort descending with `(a, b) => b.score - a.score`.',
      ],
      referenceSolution: `function rankBacklogByRice(features) {
  return features
    .map((f) => ({
      ...f,
      score: Math.round(((f.reach * f.impact * f.confidence) / f.effort) * 10) / 10,
    }))
    .sort((a, b) => b.score - a.score);
}`,
      starterCode: `function rankBacklogByRice(features) {
  // TODO: Compute RICE score rounded to 1 decimal and sort descending
  return features;
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes accurate RICE scores and ranks highest ROI first',
          expression: '(() => { const r = rankBacklogByRice([{ name: "Big Rewrite", reach: 200, impact: 2, confidence: 0.5, effort: 10 }, { name: "Quick Signup Fix", reach: 1000, impact: 2, confidence: 0.9, effort: 2 }]); return r[0].name === "Quick Signup Fix" && r[0].score === 900 && r[1].score === 20; })()',
          expectedDescription: 'Quick Signup Fix (900) outranks Big Rewrite (20)',
        },
      ],
    },

    {
      id: 'pm-m9',
      number: '09',
      title: 'Risk Register & Contingency Budget Reserve',
      durationMinutes: 25,
      scaffoldingStage: 'Stage 3 · Applied practice',
      mode: 'sandbox',
      runtime: 'js',
      lessonSummary:
        'Professionals quantify risks instead of hoping nothing goes wrong. Compute **Expected Monetary Value (EMV)** across a risk register (`probability * costImpact`) to justify an exact budget contingency reserve.',
      keyConcepts: [
        'Scoring risk severity (`probability * impact`) cleanly',
        'Computing Expected Monetary Value (`sum(probability * costImpact)`) for contingency reserves',
        'Assigning explicit risk owners and mitigation triggers',
      ],
      architectureNote:
        'Asking finance for "$18,500 EMV contingency based on 3 quantified vendor risks" gets approved; asking for "extra buffer just in case" gets cut.',
      deliverableTitle: 'Implement `computeRiskReserve(risks)`',
      deliverablePrompt:
        'Given `risks` (`{ id, probability, costImpact }`), calculate `totalReserve = Math.round(sum(probability * costImpact))` and identify `topRiskId` (the risk with largest single EMV). Return `{ totalReserve, topRiskId }`.',
      acceptanceCriteria: [
        'Sums `probability * costImpact` accurately across all risks',
        'Identifies the highest-exposure `topRiskId`',
        'Rounds `totalReserve` cleanly to nearest integer',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 09 of 12 · Risk Reserve EMV Math',
        diagram: {
          type: 'flow',
          title: 'Expected Monetary Value (EMV) Reserve',
          caption: 'Multiply likelihood by cost impact across each risk to size realistic budget buffers.',
          nodes: ['Risk Probability × Impact ($)', 'Sum Across Register', 'Defensible Reserve ($)'],
        },
        sections: [
          {
            heading: 'Data-Backed Contingency',
            explanation:
              'If a `$40,000` compliance delay has a `25%` (`0.25`) probability, its EMV is `$10,000`. Summing EMVs creates a transparent, auditable contingency budget.',
          },
        ],
        liveExample: {
          title: 'Live Example: Risk Register Reserve',
          description: 'Calculate total EMV and top risk.',
          code: 'let total = 0;\nlet topRiskId = "";\nlet topEmv = -1;\nfor (const r of risks) {\n  const emv = r.probability * r.costImpact;\n  total += emv;\n  if (emv > topEmv) { topEmv = emv; topRiskId = r.id; }\n}',
          expectedOutput: 'Returns totalReserve and highest-exposure risk ID.',
        },
        commonMistake: {
          title: 'Summing Full Cost Impacts Without Probability Weighting',
          wrongWay: 'total += r.costImpact;',
          rightWay: 'total += r.probability * r.costImpact;',
          whyItHappens:
            'Not every unlikely risk materializes simultaneously; probability weighting balances realism and protection.',
        },
        tryItMission:
          'Write `computeRiskReserve(risks)` and pass all test checks.',
      },
      knowledgeCheck: {
        question: 'What is the Expected Monetary Value (EMV) of a risk with a 30% (0.3) probability and $20,000 cost impact?',
        options: ['$6,000', '$20,000', '$60,000'],
        correctIndex: 0,
        explanation: '0.3 × $20,000 = $6,000 expected contingency reserve.',
      },
      hints: [
        'Multiply `r.probability * r.costImpact` for each risk item.',
        'Track the largest individual EMV to set `topRiskId`.',
      ],
      referenceSolution: `function computeRiskReserve(risks) {
  let total = 0;
  let topRiskId = "";
  let topEmv = -1;
  for (const r of risks) {
    const emv = r.probability * r.costImpact;
    total += emv;
    if (emv > topEmv) {
      topEmv = emv;
      topRiskId = r.id;
    }
  }
  return { totalReserve: Math.round(total), topRiskId };
}`,
      starterCode: `function computeRiskReserve(risks) {
  // TODO: Sum probability * costImpact and identify topRiskId
  return { totalReserve: 0, topRiskId: "" };
}`,
      sandboxTests: [
        {
          id: 't1',
          label: 'Computes accurate EMV contingency reserve and topRiskId',
          expression: '(() => { const res = computeRiskReserve([{ id: "R1", probability: 0.25, costImpact: 40000 }, { id: "R2", probability: 0.5, costImpact: 12000 }]); return res.totalReserve === 16000 && res.topRiskId === "R1"; })()',
          expectedDescription: '10,000 + 6,000 = 16,000; topRiskId = R1',
        },
      ],
    },

    {
      id: 'pm-m10',
      number: '10',
      title: 'Stakeholder Communication & RACI Governance',
      durationMinutes: 20,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'deliverable',
      lessonSummary:
        'Good news can wait for Friday; **Red/Amber blockers need escalation with options attached today**. Pair crisp **RACI ownership** (strictly ONE **Accountable** decision-maker per piece of work) with RAG status updates.',
      keyConcepts: [
        'Responsible vs Accountable (one throat to choke / one decision sign-off) vs Consulted vs Informed',
        'Reporting Amber/Red status early with concrete recovery options',
        'Tailoring executive updates to outcomes rather than ticket IDs',
      ],
      architectureNote:
        'When 3 executives are marked "Accountable" for one sign-off, nobody decides and launch stalls.',
      deliverableTitle: 'Write an Amber Escalation Update & RACI Rule',
      deliverablePrompt:
        'Your legal compliance review slipped 4 days, threatening launch on the critical path. Choose the healthy RACI rule and draft a crisp Amber executive update offering 2 options.',
      acceptanceCriteria: [
        'Enforces strictly 1 Accountable (A) owner per deliverable',
        'Communicates root delay + critical-path impact clearly',
        'Offers concrete recovery options rather than dumping a raw complaint',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 10 of 12 · RACI & Executive Escalation',
        diagram: {
          type: 'flow',
          title: 'Executive Escalation Anatomy',
          caption: 'Lead with RAG status, explain impact on launch, and present A/B decision options.',
          nodes: ['Status: AMBER + Impact', 'Root Blocker (4d Legal)', 'Option A vs Option B Decision'],
        },
        sections: [
          {
            heading: 'One Accountable Owner Rule',
            explanation:
              'Multiple people can be **Responsible (`R`)** for doing work, **Consulted (`C`)**, or **Informed (`I`)**, yet every deliverable must have **strictly one `A` (Accountable)** final approver.',
          },
        ],
        liveExample: {
          title: 'Live Example: Option-Backed Escalation',
          description: 'Concise executive RAG memo.',
          code: 'Status: AMBER — Legal review slipped 4 days on Critical Path.\nOption A: Trim EU VAT automation to Phase 2 to keep Sep 30 US launch.\nOption B: Shift full global launch to Oct 4 with all regions intact. Need Option A/B sign-off by 4 PM.',
          expectedOutput: 'Empowers fast executive trade-off decisions.',
        },
        commonMistake: {
          title: 'Hiding Red/Amber Risks Until Launch Morning',
          wrongWay: '"Keep reporting Green until launch day, then tell leadership it’s delayed 2 weeks."',
          rightWay: '"Flag Amber the moment Critical Path slack hits zero, paired with concrete A/B trade-offs."',
          whyItHappens:
            'Late surprises destroy executive trust far worse than early transparent trade-offs.',
        },
        tryItMission:
          'Select the strict RACI Accountable rule and draft your Option-backed Amber update.',
      },
      knowledgeCheck: {
        question: 'In a RACI matrix, how many people should hold the "A" (Accountable) role for a single deliverable?',
        options: [
          'Strictly one single person with final approval authority',
          'Everyone on the company org chart',
          'Zero people so decisions stay informal',
        ],
        correctIndex: 0,
        explanation: 'Single accountability prevents diffused decision-making and missed approvals.',
      },
      hints: [
        'Select strictly 1 Accountable (`A`) owner.',
        'Include `option` in your executive update.',
      ],
      referenceSolution: `1. RACI Standard: Strictly 1 Accountable (A) approver per deliverable; multiple people can be Responsible (R), Consulted (C), or Informed (I)
2. Amber Escalation Update: Status AMBER — Legal review slipped 4 days on our critical path. Option A: Defer EU rollout 1 week to keep Sep 30 US launch intact. Option B: Shift global launch 4 days to Oct 4. Please confirm preferred Option by EOD.`,
      deliverableFields: [
        {
          id: 'raci_rule',
          label: 'Golden Rule of RACI Ownership',
          placeholder: 'Select RACI rule',
          type: 'select',
          options: [
            'Strictly 1 Accountable (A) approver per deliverable; multiple people can be R, C, or I',
            'Assign 4 Accountable owners per task so everyone shares blame',
            'Omit Accountable owners completely',
          ],
          helperText: 'Select the governance standard.',
          validationRule: {
            exactOption: 'Strictly 1 Accountable (A) approver per deliverable; multiple people can be R, C, or I',
            errorMessage: 'Every deliverable needs strictly 1 Accountable decision maker.',
          },
        },
        {
          id: 'amber_update',
          label: 'Option-Backed Executive Amber Update',
          placeholder: 'Explain the 4-day critical path impact and present Option A vs Option B...',
          type: 'textarea',
          helperText: 'Include `option` clearly (30+ chars).',
          validationRule: { minLength: 30, mustContain: ['option'], errorMessage: 'Present actionable recovery options to leadership.' },
        },
      ],
    },

    {
      id: 'pm-m11',
      number: '11',
      title: 'Blameless Retrospectives & Process Experiments',
      durationMinutes: 20,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'deliverable',
      lessonSummary:
        'A retrospective that turns into finger-pointing wastes an hour; a **blameless retrospective** asks *"What system gap caused 3 late QA handoffs?"* and commits to **1 measurable process experiment** next sprint.',
      keyConcepts: [
        'Fixing system bottlenecks instead of blaming individuals',
        'Five-Whys root cause discovery',
        'Limiting action items to 1–2 concrete owners for Sprint N+1',
      ],
      architectureNote:
        'Ten unowned retrospective sticky notes produce zero change; one owned experiment improves team velocity measurably.',
      deliverableTitle: 'Convert QA Bottleneck Into a Concrete Process Experiment',
      deliverablePrompt:
        'For 3 consecutive sprints, 60% of tickets landed in QA on the last Thursday afternoon, causing missed Friday releases. Write a blameless root-cause note and 1 owned process experiment.',
      acceptanceCriteria: [
        'Avoids blaming QA or developers personally',
        'Sets a concrete mid-sprint WIP or QA handoff target',
        'Assigns clear measurable verification for the next sprint',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 11 of 12 · Blameless Process Improvement',
        diagram: {
          type: 'loop-cycle',
          title: 'Inspect -> Root Cause -> Owned Experiment',
          caption: 'Turn recurring friction into a single testable workflow change for the upcoming sprint.',
          nodes: ['Symptom: Thu QA Pileup', 'Root: No Mid-Sprint Cutoff', 'Experiment: Tue Demo & WIP Cap'],
        },
        sections: [
          {
            heading: 'Fix the Queue, Not the People',
            explanation:
              'When tickets arrive in QA 16 hours before release, batch size—not QA speed—is broken. Enforce WIP limits and target >= 50% of sprint points in QA by Mid-Sprint Wednesday.',
          },
        ],
        liveExample: {
          title: 'Live Example: Concrete Sprint Experiment',
          description: 'Single measurable team rule.',
          code: 'Root Cause: Oversized tickets bundled into end-of-sprint batch handoffs.\nExperiment: Cap In-Progress WIP at 1 ticket per dev and hold a Wednesday mid-sprint QA check-in (Owner: Tech Lead).',
          expectedOutput: 'Smooth continuous QA verification.',
        },
        commonMistake: {
          title: 'Writing Vague Platitudes Like "Communicate Better"',
          wrongWay: '"Action item: Engineers should work faster and QA should test quicker."',
          rightWay: '"Experiment: Cap WIP = 1 per engineer and require 50% of tickets in QA by Day 5."',
          whyItHappens:
            'Vague wishes cannot be verified in the next sprint review.',
        },
        tryItMission:
          'Draft a blameless diagnosis and 1 concrete owned process experiment.',
      },
      knowledgeCheck: {
        question: 'Why should a Sprint Retrospective produce 1–2 concrete owned experiments rather than 12 vague complaints?',
        options: [
          'Teams only execute focused, testable process changes with clear owners and success signals',
          'Agile prohibits writing more than 12 words',
          'Retrospectives replace sprint planning completely',
        ],
        correctIndex: 0,
        explanation: 'Small owned experiments actually get completed and measured in the very next sprint.',
      },
      hints: [
        'Select fixing batch handoffs / WIP limits rather than blaming people.',
        'Include `qa` or `wip` in your next-sprint experiment.',
      ],
      referenceSolution: `1. Diagnosis Approach: Blameless system fix targeting oversized end-of-sprint batches via WIP limits and early QA handoffs
2. Next-Sprint Experiment: Cap active WIP at 1 ticket per developer and review mid-sprint QA readiness on Day 5 so at least 50% of sprint points finish testing before Thursday.`,
      deliverableFields: [
        {
          id: 'retro_mindset',
          label: 'Blameless Root-Cause Framing',
          placeholder: 'Select framing',
          type: 'select',
          options: [
            'Fix the batch handoff workflow using WIP limits and mid-sprint QA milestones',
            'Reprimand QA publicly for not testing 12 tickets overnight',
            'Cancel all QA testing before launches',
          ],
          helperText: 'Choose blameless systems thinking.',
          validationRule: {
            exactOption: 'Fix the batch handoff workflow using WIP limits and mid-sprint QA milestones',
            errorMessage: 'Address the workflow queue rather than blaming people.',
          },
        },
        {
          id: 'experiment',
          label: 'Measurable Next-Sprint Experiment',
          placeholder: 'Specify WIP limit or mid-sprint QA threshold and owner...',
          type: 'textarea',
          helperText: 'Mention `qa` cleanly (25+ chars).',
          validationRule: { minLength: 25, mustContain: ['qa'], errorMessage: 'Include concrete QA flow adjustment.' },
        },
      ],
    },

    {
      id: 'pm-m12',
      number: '12',
      title: 'Final project: Enterprise SaaS Launch & Delivery Playbook',
      durationMinutes: 180,
      scaffoldingStage: 'Stage 4 · Final project',
      mode: 'rubric',
      lessonSummary:
        'Assemble all 11 delivery blocks into an executive-ready **Agile Project Delivery Final-project Playbook** spanning Charter & WBS scoping, PERT/Critical Path/Velocity forecasting, RICE & Risk EMV buffers, and RACI/Retrospective governance.',
      keyConcepts: [
        'Connecting scope charters and 1–3 day WBS slices to predictable sprints',
        'Pairing PERT, critical-path slack, and rolling velocity into honest launch commitments',
        'Governing priorities with RICE, EMV risk reserves, and single-owner RACI escalations',
      ],
      architectureNote:
        'Predictable delivery teams do not guess harder—they pair small feedback loops with rigorous math and transparent communication.',
      deliverableTitle: 'Submit Your Agile Delivery Capstone Playbook',
      deliverablePrompt:
        'Write an end-to-end Agile Delivery Capstone Brief covering Charter/WBS, PERT/Critical-Path/Velocity forecasting, RICE + Risk EMV, and RACI/Retrospective governance.',
      acceptanceCriteria: [
        'Covers Charter KPIs, Out-of-Scope boundaries, and 1–3 day WBS slices',
        'Details PERT estimation, critical-path slack, and sprint velocity math',
        'Explains RICE backlog ranking and EMV contingency reserve sizing',
        'Specifies single-Accountable RACI and blameless retrospective experiments',
      ],
      handbook: {
        puzzlePiece: 'Puzzle Piece 12 of 12 · Complete Delivery Operating System',
        diagram: {
          type: 'capstone-assembly',
          title: 'Agile Delivery Architecture',
          caption: 'Charter + WBS -> Empirical Forecast & RICE -> Risk Reserve & RACI Governance.',
          nodes: ['Charter & 1–3d WBS', 'PERT, Critical Path & Velocity', 'RICE, Risk EMV & RACI'],
        },
        sections: [
          {
            heading: 'Closing the Delivery Loop',
            explanation:
              'Demonstrate mastery across both quantitative forecasting (`PERT`, `slack`, `velocity`, `RICE`, `EMV`) and human execution (`charter`, `scope`, `RACI`, `retrospective`).',
          },
        ],
        liveExample: {
          title: 'Live Example: Structured Capstone Outline',
          description: 'Address all 4 rubric pillars thoroughly.',
          code: '1. Scope & WBS: Charter KPI + explicit Out-of-Scope fence + 1–3 day WBS deliverables.\n2. Forecasting Math: PERT (O+4M+P)/6 estimates, Critical Path 0-slack focus, and empirical rolling velocity.\n3. Prioritization & Risk: RICE value-per-week sorting and probability-weighted EMV contingency reserve.\n4. Governance: One Accountable RACI owner, option-backed Amber escalations, and owned retrospective experiments.',
          expectedOutput: 'High-scoring executive delivery brief.',
        },
        commonMistake: {
          title: 'Leaving Out Quantitative Tools',
          wrongWay: '"We will run Agile standups and launch whenever ready."',
          rightWay: 'Integrate `charter`, `wbs`, `pert`, `velocity`, `rice`, `risk`, and `raci`.',
          whyItHappens:
            'Senior PM interviews look for rigorous forecasting and trade-off math alongside Agile ceremonies.',
        },
        tryItMission:
          'Write your complete Agile Delivery Capstone Playbook covering all 4 criteria.',
      },
      hints: [
        'Include `charter`, `scope`, and `wbs` in Section 1.',
        'Include `pert`, `critical`, `velocity`, `rice`, `risk`, and `raci` across Sections 2–4.',
      ],
      referenceSolution: `1. Charter & WBS Scoping: Launch begins with a Project Charter tying work to a quantified KPI and explicit Out-of-Scope boundaries. Epics are decomposed via a WBS into 1–3 day deliverables paired with Given/When/Then acceptance criteria.
2. Empirical Estimation & Forecasting: Tasks use PERT three-point estimates (O + 4M + P) / 6 to avoid optimistic skew. We map parallel dependency tracks to protect the zero-slack critical path and forecast release sprints using completed rolling velocity rounded upward cleanly.
3. Backlog ROI & Risk Reserves: Product trade-offs run through RICE scoring (Reach × Impact × Confidence / Effort) so high-leverage fixes win priority. Uncertainties live in a quantitative Risk Register where probability × cost impact calculates our auditable EMV contingency reserve.
4. Stakeholder RACI & Continuous Improvement: Every milestone enforces strictly one Accountable (A) RACI decision maker. Critical-path slips trigger early Amber escalations with Option A/B choices, while blameless retrospectives lock 1–2 owned WIP/QA experiments per sprint.`,
      knowledgeCheck: {
        question: 'Velocity history averages 21 points and 71 points remain after deferring scope. How many sprints do you forecast?',
        options: ['4 sprints — 71/21 rounds up', '3 sprints — round to nearest', '71 sprints'],
        correctIndex: 0,
        explanation: 'Forecasts round up with Math.ceil; deferred scope stays out of remaining points.',
      },
      rubricCriteria: [
        {
          id: 'r1',
          criterion: 'Charter KPIs, Out-of-Scope Discipline & WBS Sizing',
          weight: 25,
          targetDescription: 'Covers measurable charters, scope boundaries, and 1–3 day WBS task slicing',
          requiredKeywordHints: ['charter', 'scope', 'wbs'],
          minWordCount: 15,
        },
        {
          id: 'r2',
          criterion: 'PERT, Critical Path & Empirical Velocity Forecasting',
          weight: 25,
          targetDescription: 'Explains three-point PERT math, zero-slack critical path, and velocity commits',
          requiredKeywordHints: ['pert', 'critical', 'velocity'],
          minWordCount: 15,
        },
        {
          id: 'r3',
          criterion: 'RICE Prioritization & Quantitative Risk Reserves',
          weight: 25,
          targetDescription: 'Details RICE ranking and EMV probability-weighted contingency reserves',
          requiredKeywordHints: ['rice', 'risk'],
          minWordCount: 15,
        },
        {
          id: 'r4',
          criterion: 'RACI Ownership, Amber Escalation & Retrospectives',
          weight: 25,
          targetDescription: 'Establishes single-Accountable RACI, option-backed updates, and retro experiments',
          requiredKeywordHints: ['raci', 'retrospective'],
          minWordCount: 15,
        },
      ],
    },
  ],
};
