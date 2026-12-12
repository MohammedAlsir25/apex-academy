export const SITE_NAME = 'Apex Academy';
export const SITE_TITLE_DEFAULT = 'Apex Academy — Free Start, 14 Tracks & Verified Capstones';
export const SITE_TITLE_TEMPLATE = '%s | Apex Academy';
export const SITE_DESCRIPTION =
  'Start Lesson 1 free across 14 engineering, AI, and cloud tracks. Build real sandboxes and graduate with verified capstones.';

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
    'https://apex-academy.vercel.app';

  return raw.replace(/\/+$/, '');
}
