'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

/**
 * App-level funnel tracking (mounted once in app/layout.tsx):
 * page_visit on key routes, pricing_view on /pricing, and
 * lesson1_start / lesson1_complete on the free Lesson 1 route.
 * Lesson completion is observed from the same local progress records
 * the player already writes (guest preview + signed-in state), so no
 * lesson/player layout component needs analytics hooks. Only the
 * completed flag is read; no lesson content ever leaves the browser.
 * See docs/funnel-analytics.md.
 */

const KEY_ROUTES = new Set([
  '/',
  '/courses',
  '/pricing',
  '/verify',
  '/20-answers',
  '/signup',
  '/signin',
]);

const GUEST_PROGRESS_KEY = 'apex_guest_preview_progress_v1';
const STATE_KEY_PREFIX = 'apex_academy_state_v2_';

function courseSlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/courses\/([a-z0-9-]+)(?:\/lesson\/1)?$/);
  return match ? match[1] : null;
}

function isLessonOnePath(pathname: string): boolean {
  return /^\/courses\/[a-z0-9-]+\/lesson\/1$/.test(pathname);
}

/** Module ids already marked completed for this course in local records. */
function completedModuleIds(courseId: string): Set<string> {
  const done = new Set<string>();
  try {
    const collect = (enrollment: unknown) => {
      if (!enrollment || typeof enrollment !== 'object') return;
      const modules = (enrollment as { modules?: unknown }).modules;
      if (!modules || typeof modules !== 'object') return;
      for (const [moduleId, record] of Object.entries(
        modules as Record<string, { completed?: unknown }>
      )) {
        if (record && record.completed === true) done.add(moduleId);
      }
    };
    const guestRaw = window.localStorage.getItem(GUEST_PROGRESS_KEY);
    if (guestRaw) {
      const guestMap = JSON.parse(guestRaw) as Record<string, unknown>;
      collect(guestMap?.[courseId]);
    }
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(STATE_KEY_PREFIX)) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const state = JSON.parse(raw) as {
        enrollments?: Record<string, unknown>;
      };
      collect(state?.enrollments?.[courseId]);
    }
  } catch {
    // Corrupt/blocked storage: completion detection just stays silent.
  }
  return done;
}

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const courseId = courseSlugFromPath(pathname);
    const isKeyRoute =
      KEY_ROUTES.has(pathname) || courseId !== null;
    if (isKeyRoute) {
      trackEvent(
        'page_visit',
        { route: pathname, courseId },
        `page_visit:${pathname}`
      );
    }
    if (pathname === '/pricing') {
      trackEvent('pricing_view', { route: pathname }, 'pricing_view');
    }
    if (!courseId || !isLessonOnePath(pathname)) return;

    trackEvent(
      'lesson1_start',
      { route: pathname, courseId },
      `lesson1_start:${courseId}`
    );

    // Fire lesson1_complete only for a completion that happens while
    // on this page (not one already recorded before arrival).
    const baseline = completedModuleIds(courseId);
    let fired = false;
    const check = () => {
      if (fired) return;
      const now = completedModuleIds(courseId);
      for (const moduleId of now) {
        if (!baseline.has(moduleId)) {
          fired = true;
          trackEvent(
            'lesson1_complete',
            { route: pathname, courseId },
            `lesson1_complete:${courseId}`
          );
          return;
        }
      }
    };
    const interval = window.setInterval(check, 2500);
    return () => window.clearInterval(interval);
  }, [pathname]);

  return null;
}
