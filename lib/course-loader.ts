import type { Course } from './curriculum-types';
import { getCourseSummaryById, getCourseSummaryBySlug } from './catalog-index';

const fullCourseCache = new Map<string, Course>();

const COURSE_IMPORTERS: Record<string, () => Promise<Course>> = {
  'python-programming-mastery': () =>
    import('./courses/python').then((m) => m.PYTHON_COURSE),
  'prompt-engineering-systems': () =>
    import('./courses/prompt-engineering').then((m) => m.PROMPT_ENGINEERING_COURSE),
  'machine-learning-engineering': () =>
    import('./courses/machine-learning').then((m) => m.MACHINE_LEARNING_COURSE),
  'fullstack-web-typescript': () =>
    import('./courses/fullstack-web').then((m) => m.FULLSTACK_WEB_COURSE),
  'ai-for-business-leaders': () =>
    import('./courses/ai-business-leaders').then((m) => m.AI_BUSINESS_LEADERS_COURSE),
  'sql-relational-mastery': () =>
    import('./courses/sql').then((m) => m.SQL_COURSE),
  'data-analyst-bi-track': () =>
    import('./courses/data-analyst').then((m) => m.DATA_ANALYST_COURSE),
  'cybersecurity-analyst-defense': () =>
    import('./courses/cybersecurity').then((m) => m.CYBERSECURITY_COURSE),
  'excel-financial-modeling': () =>
    import('./courses/excel-financial-modeling').then(
      (m) => m.EXCEL_FINANCIAL_MODELING_COURSE
    ),
  'computer-support-specialist': () =>
    import('./courses/computer-support').then((m) => m.COMPUTER_SUPPORT_COURSE),
  'ui-ux-product-designer': () =>
    import('./courses/ui-ux-designer').then((m) => m.UI_UX_DESIGNER_COURSE),
  'agile-project-management': () =>
    import('./courses/agile-project-management').then(
      (m) => m.AGILE_PROJECT_MANAGEMENT_COURSE
    ),
  'digital-marketing-specialist': () =>
    import('./courses/digital-marketing').then((m) => m.DIGITAL_MARKETING_COURSE),
  'social-media-specialist': () =>
    import('./courses/social-media').then((m) => m.SOCIAL_MEDIA_COURSE),
};

export function getCachedFullCourse(id: string): Course | undefined {
  return fullCourseCache.get(id);
}

export async function loadFullCourseById(id: string): Promise<Course | undefined> {
  const cached = fullCourseCache.get(id);
  if (cached) return cached;

  const importer = COURSE_IMPORTERS[id];
  if (!importer) return undefined;

  const course = await importer();
  fullCourseCache.set(course.id, course);
  return course;
}

export async function loadFullCourseBySlug(slug: string): Promise<Course | undefined> {
  const summary = getCourseSummaryBySlug(slug) ?? getCourseSummaryById(slug);
  if (!summary) return undefined;
  return loadFullCourseById(summary.id);
}
