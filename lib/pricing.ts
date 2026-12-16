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
  billingMode: 'one_time';
  intervalLabel: string;
  /** Plain-language who this plan is for (comparison table). */
  whoFor: string;
  /** How long one payment lasts; nothing auto-renews. */
  durationLabel: string;
  priceUsd: number;
  priceAed: number;
  amountCents: number;
  amountFils: number;
  grantType: GrantType;
  requiresCourse?: boolean;
  requiresTrack?: boolean;
  highlightLabel?: string;
  /** Parked SKUs stay in code for existing grants but are not sold publicly. */
  publiclyAvailable?: boolean;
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

/**
 * Founder-approved Founding Cohort pricing (Option B, approved 2026-12-15).
 * Founding prices apply to the first 100 paying students or until
 * 31 March 2027, whichever comes first. Founding students keep their
 * founding price on renewal for 12 months. After the founding period the
 * standard Apex Plus price is $49 / 179 AED Monthly and $299 / 1,099 AED
 * Annual — stated plainly, never as a fake strikethrough value stack.
 */
export function foundingTerms(currency: BillingCurrency): string {
  const standard =
    currency === 'AED'
      ? '179 AED for 31 days or 1,099 AED for 366 days'
      : '$49 for 31 days or $299 for 366 days';
  return `Founding Cohort price: applies to the first 100 paying students or until 31 March 2027, whichever comes first. Founding students keep their founding price on renewal for 12 months. After the founding period, Apex Plus rises to the standard price of ${standard}.`;
}
export const FOUNDING_SHORT =
  'Founding Cohort price — first 100 paying students or until 31 March 2027, whichever comes first. Founding renewal price honoured for 12 months.';

/**
 * Canonical free-tier wording (clarity pass): use verbatim wherever the free
 * lessons are mentioned, so the offer never reads as "3 lessons free, no
 * sign-up" or "everything after Lesson 3 needs Apex Plus" (a single-course
 * purchase also unlocks Lessons 4-12).
 */
export const FREE_TIER_SUMMARY =
  'Lesson 1 is free with no sign-up, Lessons 2–3 are free with a free account, and Lessons 4–12 are paid (Apex Plus or a single-course purchase).';
export const FREE_TIER_SHORT =
  'Lesson 1 free, no sign-up · Lessons 2–3 free with an account · Lessons 4–12 paid';

/**
 * Canonical payment terms (Section 6) — the code truth, used verbatim
 * wherever trial/checkout terms are stated:
 * - trial: 7 days, free account required, NO card upfront, NO auto-charge;
 *   it simply expires (there is nothing to cancel).
 * - paid: ONE Ziina hosted payment per plan; nothing auto-renews.
 *   Monthly = 31 days, Annual/Team = 366 days,
 *   Single Course/Pathway = lifetime.
 * - checkout adds no tax or fee; VAT treatment is not stated.
 * - no refund policy is published; the coaching promise is not a refund.
 */
export const TRIAL_TERMS =
  'The 7-day free trial needs a free account but no card upfront. It simply expires after 7 days — you are not charged automatically and there is nothing to cancel.';
export const PAID_TERMS =
  'Each paid plan is a single payment on Ziina’s hosted checkout and nothing auto-renews: Monthly lasts 31 days, Annual and Team last 366 days, and Single Course and Pathway last for life. When time-limited access ends it expires unless you choose to pay again.';
export const CHECKOUT_TAX_TERMS =
  'No tax or fee is added in our checkout, so the total is the price shown. We do not state whether VAT is included in that price.';
export const REFUND_TERMS =
  'No refund policy is published, and the 30-day final-project coaching promise (conditions apply) does not include a refund — please do not buy expecting one. Try the free lessons and the no-card trial first.';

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
    description: 'All 5 courses: SQL, Data Analyst BI, Cyber Security, Excel Financial Modeling & Computer Support Specialist.',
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
    tagline: 'All 14 project-based courses (168 lessons), portfolio templates, and unlimited verified certificates.',
    audience: 'learner',
    billingMode: 'one_time',
    intervalLabel: 'one payment · 31 days of access',
    whoFor: 'One learner who wants all 14 courses for a short, focused stretch.',
    durationLabel: '31 days',
    priceUsd: 29,
    priceAed: 109,
    amountCents: 2900,
    amountFils: 10900,
    grantType: 'pro_subscription',
    highlightLabel: 'Founding price · 7-day free trial · no card upfront',
    features: [
      'Start with a 7-day free trial (free account, no card upfront); it expires with no charge',
      'Python, SQL, prompt and TypeScript exercises run in your browser — nothing to install',
      'Case-study templates, pre-submission checklist and certificate share kit included',
      'Unlimited certificates with checkable IDs',
      '30-day final-project coaching promise (conditions apply)',
      'One payment for 31 days — does not auto-renew',
    ],
  },
  pro_annual: {
    id: 'pro_annual',
    name: 'Apex Plus Annual',
    tagline: 'All 14 project-based courses across every career pathway, for 366 days.',
    audience: 'learner',
    billingMode: 'one_time',
    intervalLabel: 'one payment · 366 days of access',
    whoFor: 'One learner working steadily through several courses over the year.',
    durationLabel: '366 days',
    priceUsd: 149,
    priceAed: 549,
    amountCents: 14900,
    amountFils: 54900,
    grantType: 'pro_subscription',
    highlightLabel: 'Founding price · 7-day free trial · no card upfront',
    features: [
      'Start with a 7-day free trial (free account, no card upfront); it expires with no charge',
      'Case-study templates, pre-submission checklist and certificate share kit included',
      'Unlimited verified certificates + Pathway Diplomas',
      '30-day final-project coaching promise (conditions apply)',
      'One payment for 366 days — does not auto-renew',
    ],
  },
  single_course: {
    id: 'single_course',
    name: 'Single Course Lifetime',
    tagline: 'Keep one complete 12-lesson course, its templates, and your verified certificate for good.',
    audience: 'learner',
    billingMode: 'one_time',
    intervalLabel: 'one payment · lifetime access',
    whoFor: 'One learner who only wants one course, to keep for good.',
    durationLabel: 'Lifetime',
    priceUsd: 49,
    priceAed: 179,
    amountCents: 4900,
    amountFils: 17900,
    grantType: 'course_unlock',
    requiresCourse: true,
    features: [
      'Lifetime access to all 12 lessons of one course you choose',
      'Case-study template, pre-submission checklist and certificate share kit included',
      'Lesson 12 final project assessed against a published 100-point rubric (structured self-check) + verified certificate with a checkable ID',
      '30-day final-project coaching promise (conditions apply)',
      'One payment, lifetime access — nothing to renew',
    ],
  },
  track_bundle: {
    id: 'track_bundle',
    name: 'Career Pathway Bundle',
    tagline: 'Every course in one career pathway (4–5 courses), ending with its pathway diploma.',
    audience: 'learner',
    billingMode: 'one_time',
    intervalLabel: 'one payment · lifetime access',
    whoFor: 'One learner committed to one career pathway (4–5 courses).',
    durationLabel: 'Lifetime',
    priceUsd: 129,
    priceAed: 479,
    amountCents: 12900,
    amountFils: 47900,
    grantType: 'bundle_unlock',
    requiresTrack: true,
    highlightLabel: 'One pathway, one payment',
    features: [
      'Lifetime unlock for every course (4–5) inside your chosen career pathway',
      'Case-study templates, pre-submission checklist and certificate share kit included',
      'Verified certificates per course + Pathway Diploma',
      '30-day final-project coaching promise (conditions apply)',
      'One payment, lifetime access — nothing to renew',
    ],
  },
  certificate_offer: {
    id: 'certificate_offer',
    name: 'Certificate Pass',
    tagline: 'Try the free lessons first (Lesson 1 with no sign-up, Lessons 2–3 with a free account), then pay once for your verified certificate, score transcript, and share kit.',
    audience: 'offer',
    billingMode: 'one_time',
    intervalLabel: 'one payment · certificate fee',
    whoFor: 'A learner ready to claim one verified certificate.',
    durationLabel: 'One certificate',
    priceUsd: 19,
    priceAed: 69,
    amountCents: 1900,
    amountFils: 6900,
    grantType: 'certificate_offer',
    requiresCourse: true,
    highlightLabel: 'Founding price',
    features: [
      'Unique verification ID anyone can look up on this site',
      '2-page certificate with your score transcript, as a PDF',
      'Certificate check link and LinkedIn share kit included',
      'One-time fee, paid when you are ready to claim your certificate',
    ],
  },
  team_5_seats: {
    id: 'team_5_seats',
    name: 'Team Upskilling (5 Seats)',
    tagline: 'Five all-access seats for your team, across all 14 courses.',
    audience: 'business',
    billingMode: 'one_time',
    intervalLabel: 'one payment · 366 days · 5 team seats',
    whoFor: 'A team lead upskilling up to 5 people across all 14 courses.',
    durationLabel: '366 days',
    priceUsd: 390,
    priceAed: 1449,
    amountCents: 39000,
    amountFils: 144900,
    grantType: 'team_seat',
    highlightLabel: 'Team Plan',
    features: [
      '5 learner seats with access to all 14 courses',
      'The same published 100-point scoring checklist for every employee',
      'Certificate lookup for checking graduate IDs',
      'One Ziina payment for 5 seats — does not auto-renew',
    ],
  },
  employer_verify: {
    id: 'employer_verify',
    name: 'Employer Talent Verification Pass',
    tagline: 'Help checking certificate records by email. Looking up an ID yourself is free.',
    audience: 'business',
    billingMode: 'one_time',
    intervalLabel: 'one payment · 366 days · hiring teams',
    whoFor: 'Hiring teams who want email help checking certificate records. Looking up an ID yourself is free.',
    durationLabel: '366 days',
    priceUsd: 290,
    priceAed: 1065,
    amountCents: 29000,
    amountFils: 106500,
    grantType: 'employer_verify',
    publiclyAvailable: false,
    highlightLabel: 'For Hiring Teams',
    features: [
      'Certificate ID lookup is free for anyone at /verify — no pass needed to check an ID',
      'Email us a candidate\'s certificate ID and we will confirm what the record shows',
      'A direct email channel for certificate questions: hello.apexacademyofficial@gmail.com',
      'For hiring teams who want help checking certificate records by email',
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

