import { expect, test } from '@playwright/test';
import {
  attachE2EBackendMocks,
  createE2EBackendStore,
} from './helpers/supabase-mock';

/**
 * Section 7 mobile/responsiveness audit: every main route at phone widths
 * (320–430) and desktop must have no horizontal overflow, no console
 * errors, a viewport-fit=cover meta (so safe-area insets work), and no
 * tap target under 44x44px. Exempt, per WCAG 2.5.8: inline links inside
 * prose, labels (their control is the target), and checkbox/radio inputs
 * inside a >=44px label card (the card is the target).
 */
const ROUTES = [
  '/',
  '/courses',
  '/courses/python-programming-mastery',
  '/courses/python-programming-mastery/lesson/1',
  '/pricing',
  '/20-answers',
  '/verify',
  '/signin',
  '/signup',
];
const WIDTHS = [320, 375, 393, 430, 1440];

for (const width of WIDTHS) {
  test.describe(`responsive audit @ ${width}px`, () => {
    test.use({
      viewport: { width, height: width > 500 ? 900 : 740 },
      hasTouch: width <= 430,
      isMobile: width <= 430,
    });

    for (const route of ROUTES) {
      test(`${route} has no overflow, console errors or <44px tap targets`, async ({
        page,
      }) => {
        const store = createE2EBackendStore();
        await attachE2EBackendMocks(page, store);
        const errors: string[] = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') errors.push(msg.text());
        });
        page.on('pageerror', (err) => errors.push(String(err)));

        await page.goto(route, { waitUntil: 'networkidle' });

        const audit = await page.evaluate(() => {
          const small: string[] = [];
          const selector =
            'a[href],button,input,select,textarea,[role=button],[role=tab],summary';
          for (const el of document.querySelectorAll(selector)) {
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) continue;
            const style = getComputedStyle(el);
            if (style.visibility === 'hidden' || style.display === 'none') continue;
            if (el.classList.contains('skip-link')) continue;
            if (el.tagName === 'A' && style.display === 'inline') continue;
            const input = el as HTMLInputElement;
            if (
              el.tagName === 'INPUT' &&
              (input.type === 'checkbox' || input.type === 'radio')
            ) {
              const label = el.closest('label');
              const labelRect = label?.getBoundingClientRect();
              if (labelRect && labelRect.height >= 44 && labelRect.width >= 44) continue;
            }
            // 43.5 = 44px target with 0.5px sub-pixel tolerance
            if (rect.height < 43.5 || rect.width < 43.5) {
              small.push(
                `${el.tagName.toLowerCase()} ${Math.round(rect.width)}x${Math.round(rect.height)} "${(el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`
              );
            }
          }
          return {
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 0.5,
            viewportMeta:
              document.querySelector('meta[name="viewport"]')?.getAttribute('content') ??
              '',
            small: [...new Set(small)],
          };
        });

        expect(audit.viewportMeta).toContain('viewport-fit=cover');
        expect(audit.overflow, `horizontal overflow on ${route} @ ${width}`).toBe(false);
        expect(audit.small, `small tap targets on ${route} @ ${width}`).toEqual([]);
        expect(errors, `console errors on ${route} @ ${width}`).toEqual([]);
      });
    }
  });
}
