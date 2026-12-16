import { useSyncExternalStore } from 'react';
import { getCourseSummaryById } from './catalog-index';
import type { CourseSummary } from './curriculum-types';
import type { PlanSkuId } from './pricing';

export type JoltGoal = 'career_switch' | 'level_up' | 'single_skill';
export type JoltDomain = 'software_ai' | 'data_ops' | 'design_growth';
export type JoltHours = 'steady_2_4' | 'focused_5_plus';
export type JoltHesitationId =
  | 'wrong_track'
  | 'wont_finish'
  | 'worth_cost'
  | 'past_burnout';

export interface JoltDecisionProfile {
  goal: JoltGoal;
  domain: JoltDomain;
  weeklyHours: JoltHours;
}

export interface JoltRecommendation {
  recommendedSku: Extract<PlanSkuId, 'pro_annual' | 'pro_monthly'>;
  alternativeSku: Extract<PlanSkuId, 'pro_annual' | 'pro_monthly'>;
  recommendedCourse: CourseSummary;
  estimatedWeeks: number;
  headline: string;
  honestRationale: string;
  scopeSummary: string;
}

export interface JoltHesitationSpec {
  id: JoltHesitationId;
  shortLabel: string;
  question: string;
  rootFear: string;
  safetyHeadline: string;
  protections: string[];
  recommendedActionLabel: string;
  recommendedActionMode: 'trial' | 'preview';
}

export const DEFAULT_JOLT_PROFILE: JoltDecisionProfile = {
  goal: 'career_switch',
  domain: 'software_ai',
  weeklyHours: 'steady_2_4',
};

export const JOLT_GOAL_OPTIONS: Array<{
  id: JoltGoal;
  label: string;
  detail: string;
}> = [
  {
    id: 'career_switch',
    label: 'Switch careers or land a role',
    detail: 'Build a verified portfolio across 2+ connected final projects.',
  },
  {
    id: 'level_up',
    label: 'Level up in my current role',
    detail: 'Finish production-grade workflows at your own weekly pace.',
  },
  {
    id: 'single_skill',
    label: 'Master 1 specific skill fast',
    detail: 'Complete one focused 12-lesson final project sprint quickly.',
  },
];

export const JOLT_DOMAIN_OPTIONS: Array<{
  id: JoltDomain;
  label: string;
  detail: string;
}> = [
  {
    id: 'software_ai',
    label: 'Engineering & AI',
    detail: 'Python, Prompt Engineering, ML, Full-Stack TypeScript.',
  },
  {
    id: 'data_ops',
    label: 'Data, SQL & Security',
    detail: 'SQL, Data Analytics, Cyber Security, Financial Modeling.',
  },
  {
    id: 'design_growth',
    label: 'Product, UX & Growth',
    detail: 'UI/UX Design, Agile PM, Digital & Social Marketing.',
  },
];

export const JOLT_HOURS_OPTIONS: Array<{
  id: JoltHours;
  label: string;
  detail: string;
}> = [
  {
    id: 'steady_2_4',
    label: '2–4 hrs / week (Steady)',
    detail: 'Ideal alongside full-time work (~6–7 weeks per final project).',
  },
  {
    id: 'focused_5_plus',
    label: '5+ hrs / week (Focused Sprint)',
    detail: 'Finish a full 12-lesson final project in roughly 3–4 weeks.',
  },
];

const COURSE_BY_INTENT: Record<JoltDomain, Record<JoltGoal, string>> = {
  software_ai: {
    career_switch: 'python-programming-mastery',
    level_up: 'fullstack-web-typescript',
    single_skill: 'prompt-engineering-systems',
  },
  data_ops: {
    career_switch: 'data-analyst-bi-track',
    level_up: 'sql-relational-mastery',
    single_skill: 'excel-financial-modeling',
  },
  design_growth: {
    career_switch: 'ui-ux-product-designer',
    level_up: 'agile-project-management',
    single_skill: 'digital-marketing-specialist',
  },
};

export function computeJoltRecommendation(
  profile: JoltDecisionProfile
): JoltRecommendation {
  const courseId =
    COURSE_BY_INTENT[profile.domain][profile.goal] ?? 'python-programming-mastery';
  const recommendedCourse =
    getCourseSummaryById(courseId) ??
    getCourseSummaryById('python-programming-mastery')!;

  const isFastSingleSprint =
    profile.goal === 'single_skill' && profile.weeklyHours === 'focused_5_plus';

  const recommendedSku: 'pro_annual' | 'pro_monthly' = isFastSingleSprint
    ? 'pro_monthly'
    : 'pro_annual';
  const alternativeSku: 'pro_annual' | 'pro_monthly' = isFastSingleSprint
    ? 'pro_annual'
    : 'pro_monthly';

  const estimatedWeeks = profile.weeklyHours === 'focused_5_plus' ? 4 : 7;

  if (isFastSingleSprint) {
    return {
      recommendedSku,
      alternativeSku,
      recommendedCourse,
      estimatedWeeks,
      headline: `Recommended: Apex Plus Monthly + ${recommendedCourse.title}`,
      honestRationale:
        'At 5+ hours per week focused on one skill, Monthly saves you money over Annual—you can finish all 12 lessons inside one or two 31-day payments without paying for a full 366 days.',
      scopeSummary: `12 interactive browser lessons · ~${estimatedWeeks} weeks at your pace · Switch courses anytime; the trial needs no card and simply expires.`,
    };
  }

  return {
    recommendedSku,
    alternativeSku,
    recommendedCourse,
    estimatedWeeks,
    headline: `Recommended: Apex Plus Annual + ${recommendedCourse.title}`,
    honestRationale:
      profile.weeklyHours === 'steady_2_4'
        ? 'At a steady 2–4 hrs/week alongside work, completing multiple final projects takes 4+ months—Annual costs about 57% less than 12 Monthly payments, with no rush. Neither auto-renews.'
        : 'For role switches and multi-course upskilling, Annual unlocks all 14 courses and Pathway Diplomas at nearly half the cost of 12 Monthly payments. Neither auto-renews.',
    scopeSummary: `Start with ${recommendedCourse.title} (~${estimatedWeeks} weeks), then stack verified final projects across all 14 courses.`,
  };
}

export const JOLT_HESITATIONS: JoltHesitationSpec[] = [
  {
    id: 'wrong_track',
    shortLabel: 'Wrong course',
    question: '"What if I pick the wrong course?"',
    rootFear: 'Fear of locking into a curriculum that does not fit your goal.',
    safetyHeadline: 'Switch courses anytime + try the free lessons first',
    protections: [
      'Try Lesson 1 in any course right now with no sign-up; Lessons 2–3 are free with a free account, and Lessons 4–12 are paid.',
      'Apex Plus unlocks all 14 courses—switch courses in one click without extra fees. Paid access does not auto-renew.',
      'Your code checkpoints and notes remain saved if you ever return to an earlier course.',
    ],
    recommendedActionLabel: 'Test Lesson 01 Free First',
    recommendedActionMode: 'preview',
  },
  {
    id: 'wont_finish',
    shortLabel: 'Busy schedule',
    question: '"What if work gets busy and I fall behind?"',
    rootFear: 'Fear of paying for another course you run out of time to finish.',
    safetyHeadline: 'Short lessons · No rigid deadlines · Coaching by email',
    protections: [
      'Every module runs straight in your browser in 20–50 minute steps—zero setup friction.',
      'No cohort expiration timers: pause during busy weeks and resume exactly where you left off.',
      'Covered by our 30-day final-project coaching promise (conditions apply): complete all 12 lessons, submit within 30 days of paying, and your structured self-check scores below 80/100, and we email feedback on the criteria you marked down. No refund is included.',
    ],
    recommendedActionLabel: 'Start 7-Day Free Trial',
    recommendedActionMode: 'trial',
  },
  {
    id: 'worth_cost',
    shortLabel: 'Worth the cost',
    question: '"How do I know it is worth paying before committing?"',
    rootFear: 'Valuation uncertainty before seeing tangible proof and value.',
    safetyHeadline: 'Nothing due today · Free lessons first · Coaching promise',
    protections: [
      'Check the lesson quality in the free lessons first — Lesson 1 with no sign-up, Lessons 2–3 with a free account — before entering any payment method.',
      'Start a 7-day Apex Plus trial with nothing due today and one-click cancellation before day 7.',
      'If you complete all 12 lessons and submit your final project within 30 days of paying but your structured self-check scores below 80/100, email us for feedback on what to fix before resubmitting. This coaching promise does not include a refund.',
    ],
    recommendedActionLabel: 'Start 7-Day Free Trial',
    recommendedActionMode: 'trial',
  },
  {
    id: 'past_burnout',
    shortLabel: 'Video burnout',
    question: '"I have quit video courses before—will I actually finish this?"',
    rootFear: 'Fear of losing motivation in passive video lectures.',
    safetyHeadline: 'Hands-on building from minute one—no passive video walls',
    protections: [
      'Build real code and finished work inside every lesson instead of watching long lectures.',
      'Progressive hints and an isolated Scratchpad let you test safely when stuck.',
      'Finish with a verified certificate scored out of 100 and a shareable link anyone can check.',
    ],
    recommendedActionLabel: 'Try Interactive Lesson 01',
    recommendedActionMode: 'preview',
  },
];

export const JOLT_CALM_CONFIDENCE_PILLARS = [
  'Lesson 1 free with no sign-up, Lessons 2–3 free with an account — try before paying',
  '7-day free trial with 1-click self-serve cancellation',
  'Switch between all 14 courses anytime—never locked in',
  '30-day final-project coaching promise (conditions apply; no refund included)',
];

const JOLT_PROFILE_KEY = 'apex_jolt_profile_v1';
const JOLT_HESITATION_KEY = 'apex_jolt_hesitation_v1';
const JOLT_CHANGE_EVENT = 'apex-jolt-state-change';

function subscribeJoltStore(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => onStoreChange();
  window.addEventListener('storage', handler);
  window.addEventListener(JOLT_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(JOLT_CHANGE_EVENT, handler);
  };
}

let cachedRawProfile: string | null = null;
let cachedParsedProfile: JoltDecisionProfile = DEFAULT_JOLT_PROFILE;

function getJoltProfileSnapshot(): JoltDecisionProfile {
  if (typeof window === 'undefined') return DEFAULT_JOLT_PROFILE;
  try {
    const raw = window.localStorage.getItem(JOLT_PROFILE_KEY);
    if (!raw) return DEFAULT_JOLT_PROFILE;
    if (raw === cachedRawProfile) return cachedParsedProfile;
    const parsed = JSON.parse(raw) as Partial<JoltDecisionProfile>;
    const validGoal = JOLT_GOAL_OPTIONS.some((g) => g.id === parsed.goal)
      ? (parsed.goal as JoltGoal)
      : DEFAULT_JOLT_PROFILE.goal;
    const validDomain = JOLT_DOMAIN_OPTIONS.some((d) => d.id === parsed.domain)
      ? (parsed.domain as JoltDomain)
      : DEFAULT_JOLT_PROFILE.domain;
    const validHours = JOLT_HOURS_OPTIONS.some((h) => h.id === parsed.weeklyHours)
      ? (parsed.weeklyHours as JoltHours)
      : DEFAULT_JOLT_PROFILE.weeklyHours;
    cachedRawProfile = raw;
    cachedParsedProfile = {
      goal: validGoal,
      domain: validDomain,
      weeklyHours: validHours,
    };
    return cachedParsedProfile;
  } catch {
    return DEFAULT_JOLT_PROFILE;
  }
}

function getJoltProfileServerSnapshot(): JoltDecisionProfile {
  return DEFAULT_JOLT_PROFILE;
}

export function saveJoltProfile(next: JoltDecisionProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    cachedRawProfile = serialized;
    cachedParsedProfile = next;
    window.localStorage.setItem(JOLT_PROFILE_KEY, serialized);
    window.dispatchEvent(new Event(JOLT_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useJoltProfile(): [
  JoltDecisionProfile,
  (next: JoltDecisionProfile) => void
] {
  const profile = useSyncExternalStore(
    subscribeJoltStore,
    getJoltProfileSnapshot,
    getJoltProfileServerSnapshot
  );
  return [profile, saveJoltProfile];
}

function getJoltHesitationSnapshot(): JoltHesitationId {
  if (typeof window === 'undefined') return 'wrong_track';
  try {
    const raw = window.localStorage.getItem(JOLT_HESITATION_KEY);
    if (raw && JOLT_HESITATIONS.some((h) => h.id === raw)) {
      return raw as JoltHesitationId;
    }
    return 'wrong_track';
  } catch {
    return 'wrong_track';
  }
}

function getJoltHesitationServerSnapshot(): JoltHesitationId {
  return 'wrong_track';
}

export function saveJoltHesitation(id: JoltHesitationId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JOLT_HESITATION_KEY, id);
    window.dispatchEvent(new Event(JOLT_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useJoltHesitation(): [
  JoltHesitationId,
  (id: JoltHesitationId) => void
] {
  const hesitationId = useSyncExternalStore(
    subscribeJoltStore,
    getJoltHesitationSnapshot,
    getJoltHesitationServerSnapshot
  );
  return [hesitationId, saveJoltHesitation];
}
