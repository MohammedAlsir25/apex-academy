import type { Course, CourseSummary, DisciplineTrack, SkillLevel } from './curriculum-types';

/**
 * Apex Academy taxonomy (single source of truth for public copy):
 * - A **course** is one 12-lesson build ending in a final project assessed against a published rubric.
 * - A **pathway** is a group of related courses (3 pathways: 5 + 5 + 4 courses).
 * - A **pathway diploma** is earned by completing every course in a pathway.
 * The word "track" is only an internal data field name; public copy says
 * "course" or "pathway".
 */
export const TOTAL_COURSES = 14;
export const TOTAL_PATHWAYS = 3;
export const LESSONS_PER_COURSE = 12;

export const PATHWAY_COURSE_COUNTS: Record<DisciplineTrack, number> = {
  'Engineering, AI & Automation': 5,
  'Data, SQL & IT Operations': 5,
  'Design, Growth & Social': 4,
};

export const TAXONOMY_SUMMARY = `${TOTAL_COURSES} courses across ${TOTAL_PATHWAYS} career pathways`;

export const COURSE_FORMAT_NOTE =
  'Every course has 12 lessons: Lessons 1–11 each add one piece of a real project, and in Lesson 12 you finish it and assess it by structured self-check against the published rubric. Lesson 1 is free with no sign-up, Lessons 2–3 are free with a free account, and Lessons 4–12 are paid.';

type DurationSource =
  | Pick<CourseSummary, 'modulesMeta'>
  | Pick<Course, 'modules'>;

/** Course duration is always the sum of its lesson durations (final project = Lesson 12, included). */
export function courseDurationMinutes(course: DurationSource): number {
  const lessons = 'modulesMeta' in course ? course.modulesMeta : course.modules;
  return lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0);
}

export function totalDurationMinutes(courses: DurationSource[]): number {
  return courses.reduce((sum, course) => sum + courseDurationMinutes(course), 0);
}

/** 420 -> "7h", 410 -> "6h 50m", 5135 -> "85h 35m" */
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

/** 420 -> "7 hours", 410 -> "6 hours 50 minutes" */
export function formatDurationLong(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hourPart = hours > 0 ? `${hours} hour${hours === 1 ? '' : 's'}` : '';
  const minutePart = minutes > 0 ? `${minutes} minute${minutes === 1 ? '' : 's'}` : '';
  return [hourPart, minutePart].filter(Boolean).join(' ') || '0 minutes';
}

/** ISO 8601 duration for structured data: 410 -> "PT6H50M" */
export function isoDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `PT${hours > 0 ? `${hours}H` : ''}${minutes > 0 ? `${minutes}M` : ''}` || 'PT0M';
}

/**
 * Canonical Beginner/Intermediate wording, used on the catalogue, every
 * course page and the 20 Answers role list so the two levels always mean
 * the same thing. There is no per-course prerequisite data beyond the
 * level itself, so nothing more specific is claimed.
 */
export const LEVEL_DESCRIPTIONS: Record<SkillLevel, string> = {
  Beginner: 'No prior experience needed — Lesson 1 starts from zero.',
  Intermediate:
    'Starts with the basics but moves faster, so some familiarity with the subject helps.',
};

export const LEVEL_SHORT_LABELS: Record<SkillLevel, string> = {
  Beginner: 'Beginner — no experience needed',
  Intermediate: 'Intermediate — some familiarity helps',
};
