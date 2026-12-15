import type { DisciplineTrack } from './curriculum-types';

export type PlanSkuId =
  | 'pro_monthly'
  | 'pro_annual'
  | 'single_course'
  | 'track_bundle'
  | 'certificate_offer'
  | 'team_5_seats'
  | 'employer_verify';

export type GrantType =
  | 'pro_subscription'
  | 'course_unlock'
  | 'bundle_unlock'
  | 'certificate_offer'
  | 'team_seat'
  | 'employer_verify';

export type BillingCurrency = 'AED' | 'USD';

export interface PricingPlanSpec {
  id: PlanSkuId;
  name: string;
  tagline: string;
  audience: 'learner' | 'offer' | 'business';
  billingMode: 'subscription' | 'one_time';
  intervalLabel: string;
  priceUsd: number;
  priceAed: number;
  amountCents: number;
  amountFils: number;
  grantType: GrantType;
  requiresCourse?: boolean;
  requiresTrack?: boolean;
  highlightLabel?: string;
  features: string[];
}

export interface EntitlementGrant {
  id: string;
  grantType: GrantType;
  courseId?: string | null;
  trackId?: string | null;
  sourceOrderId?: string | null;
  active: boolean;
  expiresAt?: string | null;
  createdAt: string;
}

export interface PaymentOrderSummary {
  id: string;
  ziinaPaymentIntentId: string;
  skuId: PlanSkuId;
  courseId?: string | null;
  trackId?: string | null;
  currencyCode: BillingCurrency;
  amountSubunits: number;
  status: 'pending' | 'completed' | 'failed' | 'canceled';
  testMode: boolean;
  createdAt: string;
}

/**
 * Lessons 01 through 03 (0-based indices 0, 1, 2) are permanently free on signed-in accounts
 * as part of the "Free Lessons + Paid Verified Certificate" & Freemium acquisition funnel.
 * Guest preview mode keeps Lesson 01 (index 0) open before free signup.
 */
export const FREE_SIGNED_IN_LESSON_COUNT = 3;

export const APEX_PLUS_TRIAL_DAYS = 7;

export const TRACK_BUNDLES: Array<{
  track: DisciplineTrack;
  label: string;
  description: string;
}> = [
  {
    track: 'Engineering, AI & Automation',
    label: 'Engineering, AI & Automation Bundle',
    description: 'All 5 courses: Python, Prompt Engineering, ML Engineering, Full-Stack TypeScript & AI for Business Leaders.',
  },
  {
    track: 'Data, SQL & IT Operations',
    label: 'Data, SQL & IT Operations Bundle',
    description: 'All 5 courses: SQL, Data Analyst BI, Cybersecurity, Excel Financial Modeling & Computer Support Specialist.',
  },
  {
    track: 'Design, Growth & Social',
    label: 'Design, Growth & Social Bundle',
    description: 'All 4 courses: UI/UX Product Designer, Agile PM, Digital Marketing & Social Media Specialist.',
  },
];

export const PRICING_PLANS: Record<PlanSkuId, PricingPlanSpec> = {
  pro_monthly: {
    id: 'pro_monthly',
    name: 'Apex Plus Monthly',
    tagline: 'All 14 capstone courses, 168 browser labs, portfolio kits, and unlimited verified certificates.',
    audience: 'learner',
    billingMode: 'subscription',
    intervalLabel: 'per month · after 7-day free trial',
    priceUsd: 49,
    priceAed: 179,
    amountCents: 4900,
    amountFils: 17900,
    grantType: 'pro_subscription',
    highlightLabel: '7-Day Free Trial · Cancel Anytime',
    features: [
      '7 days completely free to build inside Modules 04–12 across all 14 courses',
      'Unlimited interactive Python, SQL, Prompt & TypeScript sandboxes',
      'Includes case study README templates, rubric audit checklist and share kit',
      'Unlimited verified certificates + Conditional 30-Day Capstone Ship Guarantee',
    ],
  },
  pro_annual: {
    id: 'pro_annual',
    name: 'Apex Plus Annual',
    tagline: 'All 14 capstone courses across every career pathway, billed once a year.',
    audience: 'learner',
    billingMode: 'subscription',
    intervalLabel: 'per year',
    priceUsd: 299,
    priceAed: 1099,
    amountCents: 29900,
    amountFils: 109900,
    grantType: 'pro_subscription',
    highlightLabel: 'Best Value · Save 49% · 7-Day Free Trial',
    features: [
      'Start with a risk-free 7-day full-access trial across all 14 capstone courses',
      'Case study templates, rubric audit checklist and share kit included',
      'Unlimited verified certificates + Pathway Diplomas',
      'Backed by our Conditional 30-Day Capstone Ship Guarantee',
    ],
  },
  single_course: {
    id: 'single_course',
    name: 'Single Course Lifetime',
    tagline: 'Own one complete 12-lesson capstone course, templates, and verified credential forever.',
    audience: 'learner',
    billingMode: 'one_time',
    intervalLabel: 'one-time lifetime access',
    priceUsd: 79,
    priceAed: 289,
    amountCents: 7900,
    amountFils: 28900,
    grantType: 'course_unlock',
    requiresCourse: true,
    features: [
      'Lifetime access to all 12 scaffolded lessons of any 1 selected course',
      'Includes Case Study README Template, Rubric Checklist & Share Kit',
      'Module 12 rubric grading + verified certificate & public lookup ID',
      'Backed by our Conditional 30-Day Capstone Ship Guarantee',
    ],
  },
  track_bundle: {
    id: 'track_bundle',
    name: 'Career Pathway Bundle',
    tagline: 'Ship every capstone in one career pathway (4–5 courses) and graduate with its Pathway Diploma.',
    audience: 'learner',
    billingMode: 'one_time',
    intervalLabel: 'one-time bundle access',
    priceUsd: 189,
    priceAed: 699,
    amountCents: 18900,
    amountFils: 69900,
    grantType: 'bundle_unlock',
    requiresTrack: true,
    highlightLabel: 'Save up to 55%',
    features: [
      'Lifetime unlock for every course (4–5) inside your chosen career pathway',
      'Includes Case Study Templates, Pre-Flight Rubric Audit & Share Kit',
      'Verified certificates per course + Pathway Diploma',
      'Backed by our Conditional 30-Day Capstone Ship Guarantee',
    ],
  },
  certificate_offer: {
    id: 'certificate_offer',
    name: 'Paid Verified Certificate Pass',
    tagline: 'Test free lessons first, then mint your cryptographic credential, rubric transcript, and LinkedIn share kit.',
    audience: 'offer',
    billingMode: 'one_time',
    intervalLabel: 'one-time credential fee',
    priceUsd: 29,
    priceAed: 109,
    amountCents: 2900,
    amountFils: 10900,
    grantType: 'certificate_offer',
    requiresCourse: true,
    highlightLabel: 'Introductory Offer',
    features: [
      'Generates official cryptographic verification ID & public employer lookup',
      'Includes 2-page executive certificate + Rubric Transcript PDF export',
      'Includes employer verification and LinkedIn share kit',
      'One-time fee when you are ready to publish your credential',
    ],
  },
  team_5_seats: {
    id: 'team_5_seats',
    name: 'Team Upskilling (5 Seats)',
    tagline: 'Equip engineering, analytics, product, or marketing teams with all-access Pro seats.',
    audience: 'business',
    billingMode: 'one_time',
    intervalLabel: 'per year · 5 team seats',
    priceUsd: 490,
    priceAed: 1800,
    amountCents: 49000,
    amountFils: 180000,
    grantType: 'team_seat',
    highlightLabel: 'Team Plan',
    features: [
      '5 full-access Pro learner seats across all 14 capstone courses',
      'Standardized 100-point rubric scoring across employee submissions',
      'Includes Employer Talent Verification lookup privileges',
      'Consolidated annual Ziina invoice for finance teams',
    ],
  },
  employer_verify: {
    id: 'employer_verify',
    name: 'Employer Talent Verification Pass',
    tagline: 'Audit graduate capstone rubrics, verification IDs, and verified skill matrices at scale.',
    audience: 'business',
    billingMode: 'one_time',
    intervalLabel: 'per year · hiring teams',
    priceUsd: 290,
    priceAed: 1065,
    amountCents: 29000,
    amountFils: 106500,
    grantType: 'employer_verify',
    highlightLabel: 'For Hiring Teams',
    features: [
      'Priority candidate verification badge on public lookup dossiers',
      'Inspect complete capstone deliverable summaries & skill matrices',
      'Dedicated verified-graduate sourcing inquiry channel',
      'Annual access for technical recruiting & engineering leads',
    ],
  },
};

export function isPlanSkuId(value: unknown): value is PlanSkuId {
  return typeof value === 'string' && value in PRICING_PLANS;
}

export function formatMoney(
  usd: number,
  aed: number,
  currency: BillingCurrency,
  decimals = 0
): string {
  const value = currency === 'AED' ? aed : usd;
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return currency === 'AED' ? `${formatted} AED` : `$${formatted}`;
}

export function formatPlanPrice(plan: PricingPlanSpec, currency: BillingCurrency): string {
  return formatMoney(plan.priceUsd, plan.priceAed, currency);
}

/** Annual savings vs paying monthly for 12 months, from the plan prices themselves. */
export function annualSavings(currency: BillingCurrency): string {
  const monthly = PRICING_PLANS.pro_monthly;
  const annual = PRICING_PLANS.pro_annual;
  return formatMoney(
    monthly.priceUsd * 12 - annual.priceUsd,
    monthly.priceAed * 12 - annual.priceAed,
    currency
  );
}

/** Annual plan expressed per month, from the plan prices themselves. */
export function annualEffectiveMonthly(currency: BillingCurrency): string {
  const annual = PRICING_PLANS.pro_annual;
  return formatMoney(annual.priceUsd / 12, annual.priceAed / 12, currency, 2);
}

export function getPlanSubunits(plan: PricingPlanSpec, currency: BillingCurrency): number {
  return currency === 'AED' ? plan.amountFils : plan.amountCents;
}

function isGrantActive(grant: EntitlementGrant): boolean {
  if (!grant.active) return false;
  if (!grant.expiresAt) return true;
  return new Date(grant.expiresAt).getTime() > Date.now();
}

export function hasProOrTeamAccess(grants: EntitlementGrant[]): boolean {
  return grants.some(
    (g) =>
      isGrantActive(g) &&
      (g.grantType === 'pro_subscription' || g.grantType === 'team_seat')
  );
}

export function hasCourseFullAccess(
  grants: EntitlementGrant[],
  courseId: string,
  track?: string
): boolean {
  if (hasProOrTeamAccess(grants)) return true;
  return grants.some((g) => {
    if (!isGrantActive(g)) return false;
    if (g.grantType === 'course_unlock' && g.courseId === courseId) return true;
    if (g.grantType === 'bundle_unlock' && track && g.trackId === track) return true;
    return false;
  });
}

export function canMintCourseCertificate(
  grants: EntitlementGrant[],
  courseId: string,
  track?: string
): boolean {
  if (hasCourseFullAccess(grants, courseId, track)) return true;
  return grants.some(
    (g) =>
      isGrantActive(g) &&
      g.grantType === 'certificate_offer' &&
      (!g.courseId || g.courseId === courseId)
  );
}

export function hasEmployerVerificationAccess(grants: EntitlementGrant[]): boolean {
  return grants.some(
    (g) =>
      isGrantActive(g) &&
      (g.grantType === 'employer_verify' || g.grantType === 'team_seat')
  );
}

export const TRIAL_SOURCE_ORDER_ID = 'apex_plus_7day_trial';

export function hasClaimedSevenDayTrial(grants: EntitlementGrant[]): boolean {
  return grants.some((g) => g.sourceOrderId === TRIAL_SOURCE_ORDER_ID);
}

export function getActiveTrialGrant(grants: EntitlementGrant[]): EntitlementGrant | null {
  return (
    grants.find(
      (g) =>
        g.sourceOrderId === TRIAL_SOURCE_ORDER_ID &&
        g.grantType === 'pro_subscription' &&
        isGrantActive(g)
    ) ?? null
  );
}

export function getTrialDaysRemaining(grant: EntitlementGrant | null): number {
  if (!grant?.expiresAt) return 0;
  const msLeft = new Date(grant.expiresAt).getTime() - Date.now();
  if (msLeft <= 0) return 0;
  return Math.max(1, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));
}

