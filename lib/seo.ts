export const SITE_NAME = 'Apex Academy';
export const SITE_TITLE_DEFAULT = 'Apex Academy — 14 Project-Based Courses, 3 Career Pathways';
export const SITE_TITLE_TEMPLATE = '%s | Apex Academy';
export const SITE_DESCRIPTION =
  'For beginners and career-switchers: build a real project lesson by lesson in your browser. Lesson 1 is free with no sign-up, Lessons 2–3 are free with a free account, and Lessons 4–12 are paid.';

/** Monitored brand inbox — the one support address shown site-wide (APEX-25). */
export const SUPPORT_EMAIL = 'hello.apexacademyofficial@gmail.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/apex.academy.official';
export const INSTAGRAM_HANDLE = '@apex.academy.official';

/**
 * Canonical coaching-promise wording: every short mention must say
 * "coaching" (it is not a refund guarantee); the full conditions live in
 * CAPSTONE_SHIP_GUARANTEE (lib/included-templates.ts) and the FAQ.
 */
export const GUARANTEE_SHORT_LABEL = '30-day final-project coaching promise (conditions apply)';

export const SITE_OG_IMAGE = {
  url: '/og-preview.png',
  width: 1200,
  height: 630,
  alt: SITE_TITLE_DEFAULT,
  type: 'image/png',
} as const;

export function getSiteBaseUrl(): string {
  const raw =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '') ||
    // Current production domain (APEX-21: canonicals/sitemap/robots must match it)
    'https://apexacademy-app.vercel.app';

  return raw.replace(/\/+$/, '');
}
