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

export const TRACK_BUNDLES: Array<{
  track: DisciplineTrack;
  label: string;
  description: string;
}> = [
  {
    track: 'Engineering, AI & Automation',
    label: 'Engineering, AI & Automation Bundle',
    description: 'Python, Prompt Engineering, ML Engineering, Full-Stack TypeScript, AI Strategy & Cybersecurity.',
  },
  {
    track: 'Data, SQL & IT Operations',
    label: 'Data, SQL & IT Operations Bundle',
    description: 'SQL Mastery, Data Analyst BI, Excel Financial Modeling & Computer Support Specialist.',
  },
  {
    track: 'Design, Growth & Social',
    label: 'Design, Growth & Social Bundle',
    description: 'UI/UX Product Designer, Agile PM, Digital Marketing & Social Media Specialist.',
  },
];

export const PRICING_PLANS: Record<PlanSkuId, PricingPlanSpec> = {
  pro_monthly: {
    id: 'pro_monthly',
    name: 'Apex Pro Monthly',
    tagline: 'All 14 courses, 168 scaffolded lessons, and unlimited verified certificates.',
    audience: 'learner',
    billingMode: 'subscription',
    intervalLabel: 'per month',
    priceUsd: 27,
    priceAed: 99,
    amountCents: 2700,
    amountFils: 9900,
    grantType: 'pro_subscription',
    highlightLabel: 'Most Flexible',
    features: [
      'Unlock Modules 04–12 across all 14 courses immediately',
      'Unlimited interactive Python, SQL, Prompt & Web sandboxes',
      'Unlimited verified capstone certificates included',
      'Priority rubric review & portfolio credential sharing',
    ],
  },
  pro_annual: {
    id: 'pro_annual',
    name: 'Apex Pro Annual',
    tagline: 'Full-year mastery across every technical, data, product, and growth track.',
    audience: 'learner',
    billingMode: 'subscription',
    intervalLabel: 'per year (Save 33%)',
    priceUsd: 219,
    priceAed: 799,
    amountCents: 21900,
    amountFils: 79900,
    grantType: 'pro_subscription',
    highlightLabel: 'Best Value · Save 33%',
    features: [
      'Full 12-month access to all 14 courses & future releases',
      'All Multi-Course Track Specialization Diplomas included',
      'Unlimited verified capstone certificates & cryptographic verification links',
      'Direct downloadable executive portfolio & rubric breakdowns',
    ],
  },
  single_course: {
    id: 'single_course',
    name: 'Single Course Lifetime',
    tagline: 'Buy once and own every lesson and verified credential for your chosen course.',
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
      'Lifetime access to all 12 lessons of any 1 selected course',
      'Module 12 capstone rubric grading included',
      'Verified course certificate & public lookup ID included',
      'Zero recurring monthly billing',
    ],
  },
  track_bundle: {
    id: 'track_bundle',
    name: 'Career Track Bundle',
    tagline: 'Own every course in one career discipline plus your Track Specialization Diploma.',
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
      'Lifetime unlock for 4–6 courses inside your chosen discipline track',
      'Individual verified certificates for every course in the track',
      'Automatic Multi-Course Specialization Diploma eligibility',
      'Lifetime curriculum updates inside the track',
    ],
  },
  certificate_offer: {
    id: 'certificate_offer',
    name: 'Paid Verified Certificate Pass',
    tagline: 'Learn foundational lessons free and pay once to mint & publish a verified credential.',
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
      'Covers official cryptographic verification ID & public employer lookup',
      'Generates printable executive certificate & rubric scorecard PDF',
      'Attaches Apex Academy Academic Board endorsement and capstone artifact link',
      'One-time fee for a single course credential',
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
      '5 full-access Pro learner seats across all 14 capstone tracks',
      'Standardized rubric scoring across employee capstone submissions',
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

export function formatPlanPrice(plan: PricingPlanSpec, currency: BillingCurrency): string {
  if (currency === 'AED') {
    return `${plan.priceAed.toLocaleString('en-US')} AED`;
  }
  return `$${plan.priceUsd.toLocaleString('en-US')}`;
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
