export interface CourseCareerOutcome {
  roleTitle: string;
  salaryBand: string;
  jobDemand: string;
  completionWeeks: string;
  stackTags: string[];
}

export interface CareerRoleProfile {
  id: string;
  roleTitle: string;
  shortLabel: string;
  salaryBand: string;
  jobGrowth: string;
  completionTimeline: string;
  headline: string;
  summary: string;
  keySkills: string[];
  courseIds: string[];
}

export interface LearnerOutcomeStory {
  id: string;
  name: string;
  newRole: string;
  previousBackground: string;
  courseId: string;
  courseTitle: string;
  rubricScore: number;
  verificationCode: string;
  quote: string;
}

export const COURSE_CAREER_OUTCOMES: Record<string, CourseCareerOutcome> = {
  'python-programming-mastery': {
    roleTitle: 'Backend & Automation Engineer',
    salaryBand: '$92K – $138K',
    jobDemand: 'High demand across cloud & data tooling',
    completionWeeks: '4–6 weeks',
    stackTags: ['Python 3', 'CLI Tooling', 'Automated Testing', 'JSON/File I/O'],
  },
  'prompt-engineering-systems': {
    roleTitle: 'AI Solutions & Prompt Engineer',
    salaryBand: '$105K – $162K',
    jobDemand: 'Fastest-growing applied AI role',
    completionWeeks: '3–4 weeks',
    stackTags: ['Structured Outputs', 'Prompt Evals', 'Guardrails', 'JSON Schema'],
  },
  'machine-learning-engineering': {
    roleTitle: 'Machine Learning Engineer',
    salaryBand: '$124K – $178K',
    jobDemand: 'Core production AI engineering track',
    completionWeeks: '5–7 weeks',
    stackTags: ['Feature Engineering', 'Precision / Recall', 'Model Drift', 'Eval Pipelines'],
  },
  'sql-relational-mastery': {
    roleTitle: 'Analytics & Database Engineer',
    salaryBand: '$88K – $132K',
    jobDemand: 'Essential across every product & data team',
    completionWeeks: '3–5 weeks',
    stackTags: ['Relational Joins', 'Window Functions', 'CTEs', 'Query Optimization'],
  },
  'data-analyst-bi-track': {
    roleTitle: 'Product & BI Data Analyst',
    salaryBand: '$82K – $122K',
    jobDemand: 'Strong cross-industry hiring volume',
    completionWeeks: '4–5 weeks',
    stackTags: ['Cohort Retention', 'KPI Modeling', 'Funnel Diagnostics', 'Executive Briefs'],
  },
  'computer-support-specialist': {
    roleTitle: 'IT Systems & Support Specialist',
    salaryBand: '$64K – $96K',
    jobDemand: 'Direct entry path into IT & cloud ops',
    completionWeeks: '3–4 weeks',
    stackTags: ['TCP/IP & DNS', 'Incident Triage', 'IAM Permissions', 'Root-Cause Runbooks'],
  },
  'ui-ux-product-designer': {
    roleTitle: 'Product & UI/UX Designer',
    salaryBand: '$95K – $145K',
    jobDemand: 'High-impact product design specialty',
    completionWeeks: '4–6 weeks',
    stackTags: ['Design Tokens', 'WCAG Accessibility', '8pt Grids', 'Interactive Flows'],
  },
  'digital-marketing-specialist': {
    roleTitle: 'Performance Growth Strategist',
    salaryBand: '$78K – $118K',
    jobDemand: 'Revenue-tied acquisition & attribution',
    completionWeeks: '3–5 weeks',
    stackTags: ['CAC / LTV Unit Economics', 'UTM Attribution', 'Experiment Design', 'ROAS'],
  },
  'social-media-specialist': {
    roleTitle: 'Social & Content Growth Lead',
    salaryBand: '$68K – $104K',
    jobDemand: 'Creator & brand distribution engine',
    completionWeeks: '3–4 weeks',
    stackTags: ['Retention Hooks', 'Channel Cadence', 'Share-Loop Metrics', 'Campaign Audits'],
  },
  'cybersecurity-analyst-defense': {
    roleTitle: 'SOC & Cybersecurity Analyst',
    salaryBand: '$96K – $148K',
    jobDemand: 'Critical shortage across cloud & enterprise',
    completionWeeks: '4–6 weeks',
    stackTags: ['SQL SIEM Hunting', 'Zero-Trust IAM', 'IOC & Firewall Checks', 'CVSS Containment'],
  },
  'agile-project-management': {
    roleTitle: 'Technical & Agile Project Manager',
    salaryBand: '$94K – $146K',
    jobDemand: 'Core delivery role across product orgs',
    completionWeeks: '3–5 weeks',
    stackTags: ['Scrum & WBS', 'PERT & Critical Path', 'RICE Scoring', 'RACI Governance'],
  },
  'fullstack-web-typescript': {
    roleTitle: 'Full-Stack Software Engineer',
    salaryBand: '$108K – $168K',
    jobDemand: 'Highest-volume product engineering track',
    completionWeeks: '5–7 weeks',
    stackTags: ['TypeScript & State', 'REST & SQL Joins', 'RBAC & Rate Limits', 'Idempotent APIs'],
  },
  'ai-for-business-leaders': {
    roleTitle: 'AI Transformation & Product Lead',
    salaryBand: '$118K – $182K',
    jobDemand: 'Executive & PM upskilling priority',
    completionWeeks: '3–4 weeks',
    stackTags: ['Workflow Audits', 'AI ROI & Payback', 'RAG vs Fine-Tuning', 'PII Governance'],
  },
  'excel-financial-modeling': {
    roleTitle: 'FP&A & Financial Modeling Analyst',
    salaryBand: '$86K – $136K',
    jobDemand: 'Foundational finance, SaaS & strategy track',
    completionWeeks: '4–5 weeks',
    stackTags: ['3-Statement SaaS', 'SUMIFS & SQL Pivots', 'LTV / CAC & Runway', 'NPV & Scenarios'],
  },
};

export const CAREER_ROLES: CareerRoleProfile[] = [
  {
    id: 'ai-prompt',
    roleTitle: 'AI Solutions & Strategy Lead',
    shortLabel: 'AI & Prompt',
    salaryBand: '$105K – $182K',
    jobGrowth: '+36% YoY hiring demand',
    completionTimeline: '5–8 weeks across 3 capstones',
    headline: 'Design deterministic LLM workflows, RAG architectures, and board-ready AI roadmaps',
    summary:
      'Combine strict JSON prompt engineering and ML precision/recall tuning with executive AI ROI modeling, RAG vs fine-tuning decisions, and enterprise PII governance.',
    keySkills: ['Structured JSON Prompting', 'ML Evals & Drift', 'AI ROI & Payback', 'RAG & PII Guardrails'],
    courseIds: ['prompt-engineering-systems', 'machine-learning-engineering', 'ai-for-business-leaders'],
  },
  {
    id: 'cybersecurity',
    roleTitle: 'Cybersecurity & IT Defense Analyst',
    shortLabel: 'Cybersecurity',
    salaryBand: '$96K – $148K',
    jobGrowth: '460K+ open security & ops roles',
    completionTimeline: '4–6 weeks across 2 capstones',
    headline: 'Hunt threats in SQL SIEM logs, harden firewall ACLs, and lead P0 incident containment',
    summary:
      'Master CIA Triad defense, brute-force SIEM queries, IOC redaction, phishing risk scoring, and CVSS SLA remediation alongside TCP/IP and Zero-Trust IT support.',
    keySkills: ['SQL SIEM Alerting', 'IOC & Firewall Auditing', 'CVSS Incident SLAs', 'DNS & Zero-Trust IAM'],
    courseIds: ['cybersecurity-analyst-defense', 'computer-support-specialist'],
  },
  {
    id: 'fullstack-web',
    roleTitle: 'Full-Stack & Python Engineer',
    shortLabel: 'Full-Stack Web',
    salaryBand: '$98K – $168K',
    jobGrowth: 'Top-paid software delivery track',
    completionTimeline: '5–8 weeks across 2 capstones',
    headline: 'Ship resilient web APIs, relational data models, and tested Python automation engines',
    summary:
      'Build immutable UI state, REST payload validators, RBAC/IDOR security guards, sliding-window rate limiters, and Python CLI log analyzers verified by automated tests.',
    keySkills: ['TypeScript & REST APIs', 'RBAC & Rate Limiters', 'SQL Multi-Table Joins', 'Python CLI Tooling'],
    courseIds: ['fullstack-web-typescript', 'python-programming-mastery'],
  },
  {
    id: 'data-finance',
    roleTitle: 'Data, SQL & Financial Modeling Analyst',
    shortLabel: 'Data & Finance',
    salaryBand: '$82K – $136K',
    jobGrowth: '280K+ analytics & FP&A openings',
    completionTimeline: '4–7 weeks across 3 capstones',
    headline: 'Model ARR compounding, NPV scenarios, cohort retention, and executive SQL dashboards',
    summary:
      'Unite relational SQL window functions and BI funnel diagnostics with 3-statement SaaS financial modeling, SUMIFS variance analysis, LTV:CAC payback, and cash runway.',
    keySkills: ['Multi-Table SQL & CTEs', 'Cohort & A/B Diagnostics', '3-Statement SaaS Models', 'NPV & Scenario Math'],
    courseIds: ['sql-relational-mastery', 'data-analyst-bi-track', 'excel-financial-modeling'],
  },
  {
    id: 'agile-product',
    roleTitle: 'Agile PM & Product Designer',
    shortLabel: 'Agile & Product',
    salaryBand: '$94K – $146K',
    jobGrowth: 'High leverage across product orgs',
    completionTimeline: '4–7 weeks across 2 capstones',
    headline: 'Lead predictable Scrum delivery paired with WCAG-verified 8pt product design systems',
    summary:
      'Calculate PERT estimates, critical-path slack, sprint velocity, and RICE prioritization scores alongside accessible component tokens and interactive UX flows.',
    keySkills: ['PERT & Critical Path', 'Sprint Velocity & RICE', 'WCAG Contrast & 8pt Grids', 'RACI Governance'],
    courseIds: ['agile-project-management', 'ui-ux-product-designer'],
  },
  {
    id: 'growth-marketing',
    roleTitle: 'Performance Growth & Social Strategist',
    shortLabel: 'Growth & Social',
    salaryBand: '$72K – $118K',
    jobGrowth: 'Revenue-tied acquisition & retention',
    completionTimeline: '3–5 weeks across 2 capstones',
    headline: 'Scale profitable acquisition funnels with CAC/ROAS governance and high-retention content',
    summary:
      'Engineer strict UTM attribution rules, landing-page CRO experiments, bid-cap guardrails, and weighted social share loops tied directly to pipeline revenue.',
    keySkills: ['CAC / LTV Unit Economics', 'UTM Attribution Rules', '3-Second Video Hooks', 'Weighted Engagement'],
    courseIds: ['digital-marketing-specialist', 'social-media-specialist'],
  },
];

export const ECOSYSTEM_BENCHMARKS = [
  { label: 'Python & Web TS', detail: 'In-Browser IDE' },
  { label: 'SQL & SIEM Labs', detail: 'Live Table Sandbox' },
  { label: 'LLM & AI Strategy', detail: 'ROI & Guardrails' },
  { label: 'Cyber Defense', detail: 'IOC & CVSS SLAs' },
  { label: 'FP&A & Agile PM', detail: 'NPV & Critical Path' },
  { label: 'Design & Growth', detail: 'WCAG & ROAS' },
];

export const LEARNER_OUTCOMES: LearnerOutcomeStory[] = [
  {
    id: 'story-maya',
    name: 'Maya Lin',
    newRole: 'Junior Analytics Engineer · FinTech Cohort',
    previousBackground: 'Transitioned from operations coordinator',
    courseId: 'sql-relational-mastery',
    courseTitle: 'SQL for Data Analysis',
    rubricScore: 96,
    verificationCode: 'APEX-2026-SQL96',
    quote:
      'Coursera videos gave me syntax theory, but I froze on take-home tests. Writing real multi-table joins in the Apex SQL sandbox every lesson gave me a finished portfolio link I walked through live in interviews.',
  },
  {
    id: 'story-devon',
    name: 'Devon Brooks',
    newRole: 'Applied AI Engineer · SaaS Platform Team',
    previousBackground: 'Moved from QA automation into LLM tooling',
    courseId: 'prompt-engineering-systems',
    courseTitle: 'Prompt Engineering',
    rubricScore: 94,
    verificationCode: 'APEX-2026-PRM94',
    quote:
      'Trying Lesson 01 without a credit card or signup wall sold me immediately. By Lesson 12 I had an injection-tested prompt harness and a verified rubric scorecard my hiring manager inspected.',
  },
  {
    id: 'story-sofia',
    name: 'Sofia Patel',
    newRole: 'Product Designer · B2B Workflow Studio',
    previousBackground: 'Self-taught visual freelancer',
    courseId: 'ui-ux-product-designer',
    courseTitle: 'UI/UX Product Designer',
    rubricScore: 98,
    verificationCode: 'APEX-2026-UX98',
    quote:
      'The step-by-step scaffolding forced me to prove WCAG contrast math and spacing rules before advancing. My Lesson 12 capstone spec became the centerpiece case study on my portfolio.',
  },
];
