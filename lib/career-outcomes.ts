export interface CourseCareerOutcome {
  roleTitle: string;
  focusArea: string;
  completionWeeks: string;
  stackTags: string[];
}

export interface CareerRoleProfile {
  id: string;
  roleTitle: string;
  shortLabel: string;
  focusArea: string;
  completionTimeline: string;
  headline: string;
  summary: string;
  keySkills: string[];
  courseIds: string[];
}

export const COURSE_CAREER_OUTCOMES: Record<string, CourseCareerOutcome> = {
  'python-programming-mastery': {
    roleTitle: 'Backend & Automation Engineer',
    focusArea: 'CLI tooling & automated testing',
    completionWeeks: '4–6 weeks',
    stackTags: ['Python 3', 'CLI Tooling', 'Automated Testing', 'JSON/File I/O'],
  },
  'prompt-engineering-systems': {
    roleTitle: 'AI Solutions & Prompt Engineer',
    focusArea: 'Structured LLM outputs & evaluations',
    completionWeeks: '3–4 weeks',
    stackTags: ['Structured Outputs', 'Prompt Evals', 'Guardrails', 'JSON Schema'],
  },
  'machine-learning-engineering': {
    roleTitle: 'Machine Learning Engineer',
    focusArea: 'Feature pipelines & model evaluation',
    completionWeeks: '5–7 weeks',
    stackTags: ['Feature Engineering', 'Precision / Recall', 'Model Drift', 'Eval Pipelines'],
  },
  'sql-relational-mastery': {
    roleTitle: 'Analytics & Database Engineer',
    focusArea: 'Relational queries & reporting SQL',
    completionWeeks: '3–5 weeks',
    stackTags: ['Relational Joins', 'Window Functions', 'CTEs', 'Query Optimization'],
  },
  'data-analyst-bi-track': {
    roleTitle: 'Product & BI Data Analyst',
    focusArea: 'Cohort retention & KPI diagnostics',
    completionWeeks: '4–5 weeks',
    stackTags: ['Cohort Retention', 'KPI Modeling', 'Funnel Diagnostics', 'Executive Briefs'],
  },
  'computer-support-specialist': {
    roleTitle: 'IT Systems & Support Specialist',
    focusArea: 'Networking diagnostics & IAM runbooks',
    completionWeeks: '3–4 weeks',
    stackTags: ['TCP/IP & DNS', 'Incident Triage', 'IAM Permissions', 'Root-Cause Runbooks'],
  },
  'ui-ux-product-designer': {
    roleTitle: 'Product & UI/UX Designer',
    focusArea: 'Design tokens & WCAG accessibility',
    completionWeeks: '4–6 weeks',
    stackTags: ['Design Tokens', 'WCAG Accessibility', '8pt Grids', 'Interactive Flows'],
  },
  'digital-marketing-specialist': {
    roleTitle: 'Performance Growth Strategist',
    focusArea: 'Attribution & funnel experimentation',
    completionWeeks: '3–5 weeks',
    stackTags: ['CAC / LTV Unit Economics', 'UTM Attribution', 'Experiment Design', 'ROAS'],
  },
  'social-media-specialist': {
    roleTitle: 'Social & Content Growth Lead',
    focusArea: 'Retention hooks & channel audits',
    completionWeeks: '3–4 weeks',
    stackTags: ['Retention Hooks', 'Channel Cadence', 'Share-Loop Metrics', 'Campaign Audits'],
  },
  'cybersecurity-analyst-defense': {
    roleTitle: 'SOC & Cybersecurity Analyst',
    focusArea: 'SQL SIEM hunting & incident triage',
    completionWeeks: '4–6 weeks',
    stackTags: ['SQL SIEM Hunting', 'Zero-Trust IAM', 'IOC & Firewall Checks', 'CVSS Containment'],
  },
  'agile-project-management': {
    roleTitle: 'Technical & Agile Project Manager',
    focusArea: 'Critical-path planning & delivery governance',
    completionWeeks: '3–5 weeks',
    stackTags: ['Scrum & WBS', 'PERT & Critical Path', 'RICE Scoring', 'RACI Governance'],
  },
  'fullstack-web-typescript': {
    roleTitle: 'Full-Stack Software Engineer',
    focusArea: 'TypeScript APIs, RBAC & relational state',
    completionWeeks: '5–7 weeks',
    stackTags: ['TypeScript & State', 'REST & SQL Joins', 'RBAC & Rate Limits', 'Idempotent APIs'],
  },
  'ai-for-business-leaders': {
    roleTitle: 'AI Transformation & Product Lead',
    focusArea: 'Workflow ROI & enterprise AI governance',
    completionWeeks: '3–4 weeks',
    stackTags: ['Workflow Audits', 'AI ROI & Payback', 'RAG vs Fine-Tuning', 'PII Governance'],
  },
  'excel-financial-modeling': {
    roleTitle: 'FP&A & Financial Modeling Analyst',
    focusArea: '3-statement modeling & unit economics',
    completionWeeks: '4–5 weeks',
    stackTags: ['3-Statement SaaS', 'SUMIFS & SQL Pivots', 'LTV / CAC & Runway', 'NPV & Scenarios'],
  },
};

export const CAREER_ROLES: CareerRoleProfile[] = [
  {
    id: 'ai-prompt',
    roleTitle: 'AI Solutions & Strategy Lead',
    shortLabel: 'AI & Prompt',
    focusArea: 'LLM workflows, ML evals & AI governance',
    completionTimeline: '5–8 weeks across 3 capstones',
    headline: 'Design deterministic LLM workflows, RAG architectures, and structured AI roadmaps',
    summary:
      'Combine strict JSON prompt engineering and ML precision/recall tuning with practical AI ROI modeling, RAG vs fine-tuning decisions, and enterprise PII governance.',
    keySkills: ['Structured JSON Prompting', 'ML Evals & Drift', 'AI ROI & Payback', 'RAG & PII Guardrails'],
    courseIds: ['prompt-engineering-systems', 'machine-learning-engineering', 'ai-for-business-leaders'],
  },
  {
    id: 'cybersecurity',
    roleTitle: 'Cybersecurity & IT Defense Analyst',
    shortLabel: 'Cybersecurity',
    focusArea: 'SIEM queries, firewall ACLs & IAM ops',
    completionTimeline: '4–6 weeks across 2 capstones',
    headline: 'Practice threat hunting in SQL SIEM logs, firewall hardening, and incident triage',
    summary:
      'Work through CIA Triad defense, brute-force SIEM queries, IOC redaction, phishing risk scoring, and CVSS SLA remediation alongside TCP/IP and Zero-Trust IT support.',
    keySkills: ['SQL SIEM Alerting', 'IOC & Firewall Auditing', 'CVSS Incident SLAs', 'DNS & Zero-Trust IAM'],
    courseIds: ['cybersecurity-analyst-defense', 'computer-support-specialist'],
  },
  {
    id: 'fullstack-web',
    roleTitle: 'Full-Stack & Python Engineer',
    shortLabel: 'Full-Stack Web',
    focusArea: 'TypeScript APIs, auth & tested Python CLI',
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
    focusArea: 'SQL window queries, BI & 3-statement SaaS',
    completionTimeline: '4–7 weeks across 3 capstones',
    headline: 'Model ARR compounding, NPV scenarios, cohort retention, and structured SQL reporting',
    summary:
      'Unite relational SQL window functions and BI funnel diagnostics with 3-statement SaaS financial modeling, SUMIFS variance analysis, LTV:CAC payback, and cash runway.',
    keySkills: ['Multi-Table SQL & CTEs', 'Cohort & A/B Diagnostics', '3-Statement SaaS Models', 'NPV & Scenario Math'],
    courseIds: ['sql-relational-mastery', 'data-analyst-bi-track', 'excel-financial-modeling'],
  },
  {
    id: 'agile-product',
    roleTitle: 'Agile PM & Product Designer',
    shortLabel: 'Agile & Product',
    focusArea: 'Delivery systems & WCAG UI architecture',
    completionTimeline: '4–7 weeks across 2 capstones',
    headline: 'Lead structured Scrum delivery paired with WCAG-checked 8pt product design systems',
    summary:
      'Calculate PERT estimates, critical-path slack, sprint velocity, and RICE prioritization scores alongside accessible component tokens and interactive UX flows.',
    keySkills: ['PERT & Critical Path', 'Sprint Velocity & RICE', 'WCAG Contrast & 8pt Grids', 'RACI Governance'],
    courseIds: ['agile-project-management', 'ui-ux-product-designer'],
  },
  {
    id: 'growth-marketing',
    roleTitle: 'Performance Growth & Social Strategist',
    shortLabel: 'Growth & Social',
    focusArea: 'Attribution tracking & retention content',
    completionTimeline: '3–5 weeks across 2 capstones',
    headline: 'Design measurable acquisition funnels with CAC/ROAS modeling and retention strategy',
    summary:
      'Build strict UTM attribution rules, landing-page CRO experiments, bid-cap guardrails, and structured social channel audits.',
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
