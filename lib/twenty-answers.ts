import { COURSE_CATALOG } from './catalog-index';
import { COURSE_CAREER_OUTCOMES } from './career-outcomes';
import type { CourseSummary } from './curriculum-types';

/**
 * APEX-27/28/29: "20 Answers" goal-setting exercise.
 *
 * Privacy: answers live only in this browser's localStorage. They are never
 * sent to a server, published, or emailed. The only way a plan leaves the
 * browser is the visitor downloading the Markdown export themselves.
 * There is no account-save: the learner schema (profiles / enrollments /
 * milestone_progress) has no place for free-form plans, so the UI says so
 * plainly instead of promising a save we cannot honour.
 */

export const TWENTY_ANSWERS_TOTAL = 20;
export const TWENTY_ANSWERS_STORAGE_KEY = 'apex_twenty_answers_v1';
export const TWENTY_ANSWERS_EVENTS_KEY = 'apex_twenty_answers_events_v1';

export type TwentyAnswersTimeframe = 3 | 6 | 12;
export const TWENTY_ANSWERS_TIMEFRAMES: TwentyAnswersTimeframe[] = [3, 6, 12];

export type TwentyAnswersStage = 'setup' | 'write' | 'choose' | 'results';

export interface TwentyAnswersDraft {
  courseId: string | null;
  timeframeMonths: TwentyAnswersTimeframe | null;
  answers: string[];
  chosenIndex: number | null;
  stage: TwentyAnswersStage;
  updatedAt: string;
}

export function emptyTwentyAnswersDraft(): TwentyAnswersDraft {
  return {
    courseId: null,
    timeframeMonths: null,
    answers: Array.from({ length: TWENTY_ANSWERS_TOTAL }, () => ''),
    chosenIndex: null,
    stage: 'setup',
    updatedAt: new Date().toISOString(),
  };
}

export function loadTwentyAnswersDraft(): TwentyAnswersDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TWENTY_ANSWERS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TwentyAnswersDraft>;
    const base = emptyTwentyAnswersDraft();
    const answers = Array.from({ length: TWENTY_ANSWERS_TOTAL }, (_, i) =>
      typeof parsed.answers?.[i] === 'string' ? parsed.answers[i] : ''
    );
    const courseId =
      typeof parsed.courseId === 'string' &&
      COURSE_CATALOG.some((course) => course.id === parsed.courseId)
        ? parsed.courseId
        : null;
    const timeframeMonths = TWENTY_ANSWERS_TIMEFRAMES.includes(
      parsed.timeframeMonths as TwentyAnswersTimeframe
    )
      ? (parsed.timeframeMonths as TwentyAnswersTimeframe)
      : null;
    const chosenIndex =
      typeof parsed.chosenIndex === 'number' &&
      parsed.chosenIndex >= 0 &&
      parsed.chosenIndex < TWENTY_ANSWERS_TOTAL &&
      answers[parsed.chosenIndex].trim().length > 0
        ? parsed.chosenIndex
        : null;
    const stage: TwentyAnswersStage =
      parsed.stage === 'write' ||
      parsed.stage === 'choose' ||
      parsed.stage === 'results'
        ? parsed.stage
        : 'setup';
    return {
      ...base,
      courseId,
      timeframeMonths,
      answers,
      chosenIndex,
      // Never restore into a stage the draft no longer qualifies for.
      stage:
        stage !== 'setup' && (!courseId || !timeframeMonths)
          ? 'setup'
          : stage === 'results' && chosenIndex === null
            ? 'choose'
            : stage,
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : base.updatedAt,
    };
  } catch {
    return null;
  }
}

export function saveTwentyAnswersDraft(draft: TwentyAnswersDraft): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      TWENTY_ANSWERS_STORAGE_KEY,
      JSON.stringify({ ...draft, updatedAt: new Date().toISOString() })
    );
  } catch {
    // Storage full/blocked: the exercise still works for this session.
  }
}

export function clearTwentyAnswersDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TWENTY_ANSWERS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function countFilledAnswers(answers: string[]): number {
  return answers.filter((answer) => answer.trim().length > 0).length;
}

export function getTwentyAnswersCourse(
  courseId: string | null
): CourseSummary | null {
  if (!courseId) return null;
  return COURSE_CATALOG.find((course) => course.id === courseId) ?? null;
}

export function roleTitleForCourse(course: CourseSummary): string {
  return COURSE_CAREER_OUTCOMES[course.id]?.roleTitle ?? course.title;
}

export function twentyAnswersQuestion(
  course: CourseSummary,
  timeframeMonths: TwentyAnswersTimeframe
): string {
  return `What could you learn and build in the next ${timeframeMonths} months to move towards becoming a ${roleTitleForCourse(course)}?`;
}

/** Category hints only — these never insert text into an answer field. */
export const TWENTY_ANSWERS_HINTS: Array<{ label: string; hint: string }> = [
  { label: 'Skills', hint: 'A specific skill you could practise weekly, not just read about.' },
  { label: 'Projects', hint: 'Something small and finished beats something large and planned.' },
  { label: 'People to learn from', hint: 'A mentor, community, or practitioner whose work you could study.' },
  { label: 'Portfolio pieces', hint: 'An project you could show someone, with the decisions explained.' },
  { label: 'Applications', hint: 'Roles, briefs, or problems you could apply your learning to.' },
  { label: 'Habits', hint: 'A repeatable routine — time, place, and a minimum you can keep.' },
];

export function encouragementForCount(filled: number): string {
  if (filled === 0)
    return 'The first few answers are supposed to be obvious. Write them down anyway — you need them out of the way.';
  if (filled < 5)
    return 'Good — the obvious ones are coming out first, exactly as expected. Keep going.';
  if (filled < 10)
    return 'You are past the easy answers. This is where most people stop; the useful ones are further down.';
  if (filled < 15)
    return 'Halfway and beyond. If you are stuck, try a different category hint rather than rewording an earlier answer.';
  if (filled < TWENTY_ANSWERS_TOTAL)
    return 'The last few are usually the ones worth building a plan around. Push for specifics.';
  return 'All 20 written. Now pick the single strongest one — the one you would actually start.';
}

/** Markdown export the visitor downloads themselves. No signup, no email. */
export function buildTwentyAnswersPlanMarkdown(
  draft: TwentyAnswersDraft,
  course: CourseSummary
): string {
  const timeframe = draft.timeframeMonths ?? 12;
  const role = roleTitleForCourse(course);
  const lines: string[] = [
    '# My 20 Answers plan',
    '',
    `**Target role:** ${role}`,
    `**Pathway:** ${course.track}`,
    `**Timeframe:** ${timeframe} months`,
    '',
    `> ${twentyAnswersQuestion(course, timeframe)}`,
    '',
  ];
  if (draft.chosenIndex !== null && draft.answers[draft.chosenIndex]?.trim()) {
    lines.push(
      '## The answer I chose to start with',
      '',
      draft.answers[draft.chosenIndex].trim(),
      ''
    );
  }
  lines.push('## All 20 answers', '');
  draft.answers.forEach((answer, index) => {
    const marker = index === draft.chosenIndex ? ' ⭐' : '';
    lines.push(`${index + 1}. ${answer.trim()}${marker}`);
  });
  lines.push(
    '',
    '## A concrete next step at Apex Academy',
    '',
    `Recommended course: **${course.title}** (${course.track} pathway).`,
    `By Lesson 12 you finish: **${course.capstoneTitle}** — ${course.capstoneSummary}`,
    '',
    'Lesson 1 is free with no sign-up; a free account unlocks Lessons 2–3, and Lessons 4–12 are paid (Apex Plus or a single-course purchase).',
    '',
    '---',
    '',
    'Written with the 20 Answers exercise at Apex Academy. Your answers were stored only in your browser and were never published.',
    ''
  );
  return lines.join('\n');
}

/**
 * APEX-29 measurement. There is no analytics provider on the site, so events
 * are dispatched locally only: a `dataLayer` push (picked up if a tag manager
 * is ever added), a DOM CustomEvent, and per-source counters in localStorage
 * so completion / Lesson-1-start rates are reviewable by traffic source on
 * the device. Nothing is sent anywhere.
 */
export type TwentyAnswersEventName =
  | 'twenty_answers_started'
  | 'twenty_answers_answer_10'
  | 'twenty_answers_completed_20'
  | 'twenty_answers_answer_chosen'
  | 'twenty_answers_plan_exported'
  | 'twenty_answers_lesson1_started';

function trafficSource(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get('utm_source');
    if (utm) return utm.slice(0, 64);
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) return host;
      return 'internal';
    }
    return 'direct';
  } catch {
    return 'direct';
  }
}

export function trackTwentyAnswersEvent(
  name: TwentyAnswersEventName,
  detail: Record<string, string | number | null> = {}
): void {
  if (typeof window === 'undefined') return;
  const source = trafficSource();
  const payload = { event: name, source, ...detail };
  try {
    const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
    if (Array.isArray(w.dataLayer)) w.dataLayer.push(payload);
    window.dispatchEvent(new CustomEvent(name, { detail: payload }));
    const raw = window.localStorage.getItem(TWENTY_ANSWERS_EVENTS_KEY);
    const counters: Record<string, number> = raw ? JSON.parse(raw) : {};
    const key = `${name}:${source}`;
    counters[key] = (counters[key] ?? 0) + 1;
    window.localStorage.setItem(TWENTY_ANSWERS_EVENTS_KEY, JSON.stringify(counters));
  } catch {
    // Measurement must never break the exercise.
  }
}
