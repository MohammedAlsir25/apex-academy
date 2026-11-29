export interface CourseTestimonial {
  id: string;
  learnerName: string;
  currentRole: string;
  priorBackground: string;
  outcomeHighlight: string;
  rubricScore: number;
  verificationCode: string;
  quote: string;
}

export const COURSE_TESTIMONIALS_BY_ID: Record<string, CourseTestimonial[]> = {
  'python-programming-mastery': [
    {
      id: 'py-t1',
      learnerName: 'Nadia Kowalski',
      currentRole: 'Backend Automation Engineer · Northstar Logistics',
      priorBackground: 'Previously Operations Coordinator',
      outcomeHighlight: 'Shipped CLI log-parser capstone · hired in 5 weeks',
      rubricScore: 96,
      verificationCode: 'APEX-2026-PY96',
      quote:
        'Every module added real file parsing, exception handling, and pytest assertions onto one evolving CLI tool. Walking an engineering manager through my Lesson 12 repository settled every doubt about my Python fundamentals.',
    },
    {
      id: 'py-t2',
      learnerName: 'Tariq Al-Mansoor',
      currentRole: 'Junior Platform Developer · FinLedger',
      priorBackground: 'Previously Technical Support Specialist',
      outcomeHighlight: 'Automated 14 hrs/week of CSV ingestion at work',
      rubricScore: 94,
      verificationCode: 'APEX-2026-PY94',
      quote:
        'Writing clean functions in the browser sandbox with immediate test feedback broke my tutorial loop. I took the JSON normalization patterns straight into our internal billing pipeline.',
    },
    {
      id: 'py-t3',
      learnerName: 'Hannah Park',
      currentRole: 'Data Integration Engineer · ClearHealth',
      priorBackground: 'Previously BioLab Research Assistant',
      outcomeHighlight: '98/100 rubric score · 3 interview callbacks in 3 weeks',
      rubricScore: 98,
      verificationCode: 'APEX-2026-PY98',
      quote:
        'Instead of toy exercises, the scaffolding forced me to handle malformed records, edge-case dates, and modular packaging cleanly before advancing to the capstone.',
    },
  ],
  'prompt-engineering-systems': [
    {
      id: 'prm-t1',
      learnerName: 'Devon Brooks',
      currentRole: 'Applied AI Engineer · Verve Cloud',
      priorBackground: 'Moved from QA Test Automation',
      outcomeHighlight: 'Built injection-tested JSON harness · +28% compensation jump',
      rubricScore: 95,
      verificationCode: 'APEX-2026-PR95',
      quote:
        'Lesson 01 hooked me immediately with strict schema validation. By Lesson 12 I had an adversarial prompt-eval harness and rubric scorecard that our VP of Engineering inspected directly.',
    },
    {
      id: 'prm-t2',
      learnerName: 'Camille Laurent',
      currentRole: 'AI Solutions Architect · Mercer Digital',
      priorBackground: 'Previously Technical Copywriter',
      outcomeHighlight: 'Cut hallucinated support drafts by 71% across 4 workflows',
      rubricScore: 97,
      verificationCode: 'APEX-2026-PR97',
      quote:
        'Most prompt courses hand out generic tricks. Here I learned deterministic JSON schemas, few-shot boundary testing, and measurable eval rubrics clients actually trust in production.',
    },
    {
      id: 'prm-t3',
      learnerName: 'Rohan Deshmukh',
      currentRole: 'Product Specialist, LLM Tooling · RelayOps',
      priorBackground: 'Previously Solutions Consultant',
      outcomeHighlight: 'Deployed structured extraction spec in 4 weeks',
      rubricScore: 93,
      verificationCode: 'APEX-2026-PR93',
      quote:
        'The sandbox checks caught subtle schema drift and prompt-leak risks right away. Having a verified verification link made showcasing my AI eval discipline effortless.',
    },
  ],
  'machine-learning-engineering': [
    {
      id: 'ml-t1',
      learnerName: 'Elena Vance',
      currentRole: 'Machine Learning Engineer · PulseGrid',
      priorBackground: 'Previously Actuarial Analyst',
      outcomeHighlight: 'Improved churn precision-recall F1 by +19% in capstone',
      rubricScore: 97,
      verificationCode: 'APEX-2026-ML97',
      quote:
        'Focusing on feature leakage, class imbalance, and model drift monitoring bridged the gap between academic notebooks and real production ML.',
    },
    {
      id: 'ml-t2',
      learnerName: 'Samuel Osei',
      currentRole: 'Applied ML Developer · FreightSense',
      priorBackground: 'Previously Backend Java Developer',
      outcomeHighlight: 'Transitioned to core ML team in 6 weeks',
      rubricScore: 95,
      verificationCode: 'APEX-2026-ML95',
      quote:
        'Every module challenged my threshold tradeoffs and calibration math with real test assertions. My capstone evaluation brief became the exact template we use for weekly model reviews.',
    },
    {
      id: 'ml-t3',
      learnerName: 'Mei-Ling Zhou',
      currentRole: 'Decision Scientist · Aurora Retail',
      priorBackground: 'Previously Business Intelligence Analyst',
      outcomeHighlight: '96/100 capstone rubric · promoted to Decision Scientist',
      rubricScore: 96,
      verificationCode: 'APEX-2026-ML96',
      quote:
        'The incremental scaffolding made cross-validation splits, precision-recall curves, and drift thresholds intuitive rather than abstract formulas.',
    },
  ],
  'fullstack-web-typescript': [
    {
      id: 'fs-t1',
      learnerName: 'Lucas Ferreira',
      currentRole: 'Full-Stack Engineer · HarborPay',
      priorBackground: 'Previously Freelance WordPress Builder',
      outcomeHighlight: 'Shipped RBAC + rate-limited TypeScript API · hired in 6 weeks',
      rubricScore: 98,
      verificationCode: 'APEX-2026-FS98',
      quote:
        'Building immutable UI state, REST payload validation, IDOR guards, and sliding-window rate limiters in one cohesive codebase taught me how real engineering teams ship software.',
    },
    {
      id: 'fs-t2',
      learnerName: 'Priya Nair',
      currentRole: 'Software Engineer II · LatticeWorks',
      priorBackground: 'Previously Front-End Intern',
      outcomeHighlight: 'Passed full-stack system round using capstone patterns',
      rubricScore: 95,
      verificationCode: 'APEX-2026-FS95',
      quote:
        'In interviews I got asked about idempotent endpoints and authorization boundaries—topics I had literally just implemented and tested in Modules 07 through 12.',
    },
    {
      id: 'fs-t3',
      learnerName: 'Jordan Vance-Kim',
      currentRole: 'Product Engineer · Beacon Health',
      priorBackground: 'Self-taught React developer',
      outcomeHighlight: 'Eliminated API race bugs in live onboarding rewrite',
      rubricScore: 94,
      verificationCode: 'APEX-2026-FS94',
      quote:
        'The TypeScript strictness and server validation labs pushed me past copying snippets into reasoning cleanly about schemas, joins, and error recovery.',
    },
  ],
  'ai-for-business-leaders': [
    {
      id: 'aibl-t1',
      learnerName: 'Claire Henderson',
      currentRole: 'VP of Product Strategy · Horizon Insurance',
      priorBackground: 'Previously Director of Operations',
      outcomeHighlight: 'Approved $420K RAG rollout with 7-month payback model',
      rubricScore: 97,
      verificationCode: 'APEX-2026-AI97',
      quote:
        'Instead of hype slides, this course forced me to calculate real token unit economics, RAG vs fine-tuning tradeoffs, and PII governance gates before presenting to our board.',
    },
    {
      id: 'aibl-t2',
      learnerName: 'David Park',
      currentRole: 'Head of AI Transformation · Cobalt Advisory',
      priorBackground: 'Previously Management Consultant',
      outcomeHighlight: 'Delivered 12-week enterprise AI charter in 4 weeks',
      rubricScore: 95,
      verificationCode: 'APEX-2026-AI95',
      quote:
        'The ROI payback calculator and human-in-the-loop escalation rubrics gave our leadership team a concrete framework to say yes to high-leverage pilots and kill risky ones early.',
    },
    {
      id: 'aibl-t3',
      learnerName: 'Amara Nwosu',
      currentRole: 'Senior Product Manager · MetroBank',
      priorBackground: 'Previously Digital Transformation PM',
      outcomeHighlight: 'Reduced vendor eval cycle from 10 weeks to 3 weeks',
      rubricScore: 96,
      verificationCode: 'APEX-2026-AI96',
      quote:
        'Every lesson translated directly into executive artifacts—workflow audits, latency budgets, and compliance checklists my engineering leads immediately respected.',
    },
  ],
  'sql-relational-mastery': [
    {
      id: 'sql-t1',
      learnerName: 'Maya Lin',
      currentRole: 'Junior Analytics Engineer · FinTech Cohort',
      priorBackground: 'Previously Operations Coordinator',
      outcomeHighlight: '96/100 rubric score · aced live SQL take-home interview',
      rubricScore: 96,
      verificationCode: 'APEX-2026-SQL96',
      quote:
        'Video lectures gave me syntax theory, but I froze on take-home tests. Writing real multi-table joins and window functions in the Apex SQL sandbox gave me a verified portfolio link I walked through live.',
    },
    {
      id: 'sql-t2',
      learnerName: 'Carlos Mendez',
      currentRole: 'Data & Reporting Specialist · Waypoint Supply',
      priorBackground: 'Previously Excel Inventory Planner',
      outcomeHighlight: 'Replaced 9 manual spreadsheets with 4 CTE views',
      rubricScore: 94,
      verificationCode: 'APEX-2026-SQL94',
      quote:
        'Learning CTEs, cohort retention queries, and query-plan diagnostics step by step turned intimidating 200-line reporting queries into clean modular SQL.',
    },
    {
      id: 'sql-t3',
      learnerName: 'Rachel Kim',
      currentRole: 'Product Data Analyst · BrightCart',
      priorBackground: 'Previously Customer Success Manager',
      outcomeHighlight: 'Hired within 4 weeks of earning SQL certificate',
      rubricScore: 97,
      verificationCode: 'APEX-2026-SQL97',
      quote:
        'The automated assertions caught subtle NULL-join duplicates and off-by-one window frames immediately so I built genuine confidence before interviewing.',
    },
  ],
  'data-analyst-bi-track': [
    {
      id: 'da-t1',
      learnerName: 'Owen Gallagher',
      currentRole: 'Product & BI Analyst · Streamline SaaS',
      priorBackground: 'Previously Account Executive',
      outcomeHighlight: 'Presented funnel drop-off brief · landed BI role in 5 weeks',
      rubricScore: 96,
      verificationCode: 'APEX-2026-DA96',
      quote:
        'Combining cohort retention tables with executive KPI briefs taught me how to turn messy event logs into clear recommendations leadership acts on immediately.',
    },
    {
      id: 'da-t2',
      learnerName: 'Fatima Zahra',
      currentRole: 'Senior Revenue Analyst · CloudScale',
      priorBackground: 'Previously Marketing Coordinator',
      outcomeHighlight: 'Identified +14% trial-to-paid conversion leak at work',
      rubricScore: 95,
      verificationCode: 'APEX-2026-DA95',
      quote:
        'The A/B significance checks and KPI decomposition milestones stopped me from cherry-picking vanity charts and sharpened every weekly business review I run.',
    },
    {
      id: 'da-t3',
      learnerName: 'Kevin Sato',
      currentRole: 'Business Intelligence Analyst · Harbor Health',
      priorBackground: 'Previously Financial Operations Associate',
      outcomeHighlight: '98/100 capstone rubric · 4 final-round interviews',
      rubricScore: 98,
      verificationCode: 'APEX-2026-DA98',
      quote:
        'Hiring managers loved inspecting the interactive cohort metrics and executive narrative in my Lesson 12 capstone instead of generic Kaggle charts.',
    },
  ],
  'cybersecurity-analyst-defense': [
    {
      id: 'sec-t1',
      learnerName: 'Marcus Holloway',
      currentRole: 'SOC Analyst Tier 1 · Sentinel Cloud',
      priorBackground: 'Previously Helpdesk Technician',
      outcomeHighlight: 'Shipped SQL SIEM hunting & CVSS playbook · hired in 5 weeks',
      rubricScore: 97,
      verificationCode: 'APEX-2026-SC97',
      quote:
        'Writing real SQL SIEM queries to isolate brute-force authentication spikes and drafting P0 containment runbooks prepared me for exact questions asked in my SOC panel.',
    },
    {
      id: 'sec-t2',
      learnerName: 'Aisha Mohammed',
      currentRole: 'Information Security Analyst · Crestline Bank',
      priorBackground: 'Previously Network Admin Assistant',
      outcomeHighlight: 'Cut phishing triage SLA to under 15 minutes',
      rubricScore: 95,
      verificationCode: 'APEX-2026-SC95',
      quote:
        'From IOC redaction and firewall ACL audits to CVSS remediation SLAs, every lesson modeled real incident response instead of multiple-choice trivia.',
    },
    {
      id: 'sec-t3',
      learnerName: 'Liam O’Connor',
      currentRole: 'Cloud Security Specialist · Nordik Hosting',
      priorBackground: 'Previously Linux Systems Apprentice',
      outcomeHighlight: '94/100 rubric score · promoted internally to SecOps',
      rubricScore: 94,
      verificationCode: 'APEX-2026-SC94',
      quote:
        'The Zero-Trust IAM escalation drills exposed real permission misconfigurations I immediately flagged and hardened in our staging cluster.',
    },
  ],
  'excel-financial-modeling': [
    {
      id: 'fin-t1',
      learnerName: 'Sophia Bennett',
      currentRole: 'FP&A Analyst · Beacon SaaS',
      priorBackground: 'Previously Staff Accountant',
      outcomeHighlight: 'Built 3-statement SaaS model · promoted to FP&A in 4 weeks',
      rubricScore: 98,
      verificationCode: 'APEX-2026-FM98',
      quote:
        'Linking ARR cohorts, SUMIFS variance checks, LTV:CAC payback, and cash runway sensitivity tables in one cohesive capstone gave me an instant edge during our modeling case test.',
    },
    {
      id: 'fin-t2',
      learnerName: 'Daniel Cho',
      currentRole: 'Strategic Finance Associate · VentureLine',
      priorBackground: 'Previously Corporate Banking Intern',
      outcomeHighlight: 'Completed 36-month NPV & scenario model · 96/100 score',
      rubricScore: 96,
      verificationCode: 'APEX-2026-FM96',
      quote:
        'The formula discipline and balance-sheet check assertions caught circularity and sign errors automatically so my models reconcile cleanly every time.',
    },
    {
      id: 'fin-t3',
      learnerName: 'Nora Alverez',
      currentRole: 'Revenue Operations Manager · SignalFlow',
      priorBackground: 'Previously Sales Operations Analyst',
      outcomeHighlight: 'Rebuilt executive burn & headcount forecast in 3 weeks',
      rubricScore: 95,
      verificationCode: 'APEX-2026-FM95',
      quote:
        'Bridging spreadsheet variance formulas with SQL cohort exports let me answer CFO runway questions in minutes rather than days.',
    },
  ],
  'computer-support-specialist': [
    {
      id: 'it-t1',
      learnerName: 'Trevor Jenkins',
      currentRole: 'IT Systems Specialist · Meridian MedTech',
      priorBackground: 'Previously Retail Hardware Technician',
      outcomeHighlight: 'Mastered DNS, IAM & triage runbooks · hired in 4 weeks',
      rubricScore: 95,
      verificationCode: 'APEX-2026-IT95',
      quote:
        'Tracing real TCP/IP packet failures, DNS propagation bugs, and IAM lockouts inside the browser labs gave me practical troubleshooting instincts before day one on the desk.',
    },
    {
      id: 'it-t2',
      learnerName: 'Brianna Torres',
      currentRole: 'Desktop & Cloud Support Engineer · CivicCloud',
      priorBackground: 'Previously Customer Care Lead',
      outcomeHighlight: 'Resolved 92% of Tier-1 escalations on first touch',
      rubricScore: 94,
      verificationCode: 'APEX-2026-IT94',
      quote:
        'Writing structured root-cause runbooks alongside hands-on permission diagnostics showed hiring managers I could document and prevent repeat outages.',
    },
    {
      id: 'it-t3',
      learnerName: 'Kofi Mensah',
      currentRole: 'Junior Systems Administrator · Parkview School District',
      priorBackground: 'Career switcher from Logistics',
      outcomeHighlight: '97/100 capstone rubric · first full-time IT role',
      rubricScore: 97,
      verificationCode: 'APEX-2026-IT97',
      quote:
        'The step-by-step scaffolding removed all guesswork—by Module 12 I had a verified troubleshooting portfolio I referenced throughout my panel interview.',
    },
  ],
  'ui-ux-product-designer': [
    {
      id: 'ux-t1',
      learnerName: 'Sofia Patel',
      currentRole: 'Product Designer · B2B Workflow Studio',
      priorBackground: 'Previously Freelance Visual Designer',
      outcomeHighlight: '98/100 rubric score · capstone became lead portfolio case study',
      rubricScore: 98,
      verificationCode: 'APEX-2026-UX98',
      quote:
        'The scaffolding forced me to prove WCAG contrast ratios, 8pt spacing math, and error-state flows before advancing. Hiring panels spent 20 minutes walking through my Lesson 12 spec.',
    },
    {
      id: 'ux-t2',
      learnerName: 'Noah Lindqvist',
      currentRole: 'UI/UX Designer · Compass Mobility',
      priorBackground: 'Previously Front-End CSS Contractor',
      outcomeHighlight: 'Standardized 42 accessible design tokens · hired in 5 weeks',
      rubricScore: 95,
      verificationCode: 'APEX-2026-UX95',
      quote:
        'Instead of pretty Dribbble screens, every module graded information hierarchy, keyboard states, and token consistency that engineering teams actually build from.',
    },
    {
      id: 'ux-t3',
      learnerName: 'Zoe Takahashi',
      currentRole: 'Associate Product Designer · CareLoop',
      priorBackground: 'Previously UX Research Coordinator',
      outcomeHighlight: 'Shipped end-to-end checkout redesign · +31% task completion',
      rubricScore: 96,
      verificationCode: 'APEX-2026-UX96',
      quote:
        'Pair-testing heuristic fixes with neutral usability scripts gave me crisp before/after evidence that stood out immediately in design portfolio reviews.',
    },
  ],
  'agile-project-management': [
    {
      id: 'pm-t1',
      learnerName: 'Rachelle Brooks',
      currentRole: 'Technical Project Manager · Harbor Cloud',
      priorBackground: 'Previously Senior Business Analyst',
      outcomeHighlight: 'Delivered PERT & critical-path capstone · promoted in 4 weeks',
      rubricScore: 97,
      verificationCode: 'APEX-2026-PM97',
      quote:
        'Calculating PERT variance, critical-path slack, sprint velocity, and RICE prioritization hands-on gave me real quantitative confidence when defending release dates to executives.',
    },
    {
      id: 'pm-t2',
      learnerName: 'Victor Alvarez',
      currentRole: 'Scrum Master & Delivery Lead · CoreBank',
      priorBackground: 'Previously QA Lead',
      outcomeHighlight: 'Improved sprint predictability from 64% to 91%',
      rubricScore: 95,
      verificationCode: 'APEX-2026-PM95',
      quote:
        'The RACI governance and dependency-unblocking labs translated straight into our Monday standups and quarterly planning rituals.',
    },
    {
      id: 'pm-t3',
      learnerName: 'Grace Chen',
      currentRole: 'Product Delivery Manager · Relay Health',
      priorBackground: 'Previously Client Implementation Manager',
      outcomeHighlight: '96/100 rubric score · 2 TPM offers in 5 weeks',
      rubricScore: 96,
      verificationCode: 'APEX-2026-PM96',
      quote:
        'Having a verified delivery charter, risk register, and burndown simulation in my portfolio proved I could run complex cross-functional launches, not just recite Scrum terms.',
    },
  ],
  'digital-marketing-specialist': [
    {
      id: 'dm-t1',
      learnerName: 'Ethan Morales',
      currentRole: 'Performance Growth Strategist · Kinetix Commerce',
      priorBackground: 'Previously Brand Copywriter',
      outcomeHighlight: 'Built UTM & CAC/ROAS model · grew qualified leads +44%',
      rubricScore: 96,
      verificationCode: 'APEX-2026-DM96',
      quote:
        'Most marketing courses stop at ad interface clicks. Here I engineered strict UTM governance, landing-page CRO hypotheses, and LTV:CAC payback math that proved real revenue impact.',
    },
    {
      id: 'dm-t2',
      learnerName: 'Hannah Goldberg',
      currentRole: 'Paid Acquisition Manager · Bloom & Co.',
      priorBackground: 'Previously Media Planner',
      outcomeHighlight: 'Cut wasted non-converting ad spend by 29% in 30 days',
      rubricScore: 94,
      verificationCode: 'APEX-2026-DM94',
      quote:
        'The bid-cap guardrails and experiment sample-size labs gave me concrete frameworks I used to audit and restructure our paid search budget immediately.',
    },
    {
      id: 'dm-t3',
      learnerName: 'Omar Farooq',
      currentRole: 'Demand Generation Specialist · StackPulse',
      priorBackground: 'Previously SDR Team Lead',
      outcomeHighlight: '95/100 capstone rubric · moved from SDR to Demand Gen',
      rubricScore: 95,
      verificationCode: 'APEX-2026-DM95',
      quote:
        'Walking the hiring director through my Lesson 12 attribution audit and funnel unit economics turned a cold career pivot into an immediate job offer.',
    },
  ],
  'social-media-specialist': [
    {
      id: 'sm-t1',
      learnerName: 'Chloe Vance',
      currentRole: 'Social & Content Growth Lead · Solace Studio',
      priorBackground: 'Previously Freelance Photographer',
      outcomeHighlight: '2.4x organic share-loop lift in 6 weeks · promoted to Lead',
      rubricScore: 97,
      verificationCode: 'APEX-2026-SM97',
      quote:
        'Learning 3-second retention hooks, weighted engagement math, and multi-format repurposing systems turned guesswork posting into a repeatable brand growth channel.',
    },
    {
      id: 'sm-t2',
      learnerName: 'Mateo Silva',
      currentRole: 'Creator Partnerships & Social Strategist · PulseWear',
      priorBackground: 'Previously Community Moderator',
      outcomeHighlight: 'Built 90-day creator brief & crisis SLA · hired in 4 weeks',
      rubricScore: 95,
      verificationCode: 'APEX-2026-SM95',
      quote:
        'The creator vetting rubrics and crisis escalation SLAs gave my portfolio executive polish—brands immediately saw I understood risk and ROI, not just trends.',
    },
    {
      id: 'sm-t3',
      learnerName: 'Lauren Kim',
      currentRole: 'Brand Social Manager · Kinfolk Pantry',
      priorBackground: 'Previously PR Junior Associate',
      outcomeHighlight: '96/100 rubric score · +62% saves & DM shares',
      rubricScore: 96,
      verificationCode: 'APEX-2026-SM96',
      quote:
        'Every lesson linked creative storytelling directly to audience retention metrics and weekly content mix ratios I still check every Friday.',
    },
  ],
};

export function getCourseTestimonials(courseId: string): CourseTestimonial[] {
  return COURSE_TESTIMONIALS_BY_ID[courseId] ?? [];
}
