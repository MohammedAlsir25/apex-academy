'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { CourseSummary } from '@/lib/curriculum-types';
import { lessonOnePath } from '@/lib/routes';
import {
  DEFAULT_STATE,
  loadGuestBookmarks,
  saveGuestBookmarks,
  saveLocalState,
  syncStateFromSupabase,
  type AcademyState,
} from '@/lib/storage';
import { Header } from './Header';
import { Breadcrumbs } from './Breadcrumbs';
import { Footer } from './Footer';
import { PortfolioSkeleton } from './FluidPrimitives';

const PortfolioAndCertificates = dynamic(
  () => import('./PortfolioAndCertificates').then((m) => m.PortfolioAndCertificates),
  { ssr: false, loading: () => <PortfolioSkeleton /> }
);

/**
 * Public certificate registry at /verify. Lookup works for guests;
 * signed-in learners also see their own issued certificates.
 */
export function VerifyClient({ initialCode }: { initialCode: string | null }) {
  const router = useRouter();
  const [state, setState] = useState<AcademyState>(DEFAULT_STATE);

  useEffect(() => {
    let active = true;
    syncStateFromSupabase()
      .then((synced) => {
        if (active) setState(synced);
      })
      .catch(() => {
        if (active) {
          setState({ ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleBookmark = useCallback((courseId: string) => {
    setState((prev) => {
      const current = prev.bookmarkedCourseIds ?? [];
      const nextBookmarks = current.includes(courseId)
        ? current.filter((id) => id !== courseId)
        : [courseId, ...current];
      saveGuestBookmarks(nextBookmarks);
      const next: AcademyState = { ...prev, bookmarkedCourseIds: nextBookmarks };
      if (prev.profile.userId) saveLocalState(next);
      return next;
    });
  }, []);

  const openCourse = useCallback(
    (course: CourseSummary) => {
      if (state.profile.userId) {
        router.push(`/?enroll=${encodeURIComponent(course.id)}`);
      } else {
        router.push(lessonOnePath(course.slug));
      }
    },
    [router, state.profile.userId]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-clip">
      <Header
        activeView="certificates"
        enrolledCount={Object.keys(state.enrollments).length}
        isAuthenticated={Boolean(state.profile.userId)}
      />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Verify a certificate' }]} />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PortfolioAndCertificates
          mode="certificates"
          isAuthenticated={Boolean(state.profile.userId)}
          learnerName={state.profile.name}
          learnerHeadline={state.profile.headline}
          enrollments={state.enrollments}
          certificates={state.certificates}
          bookmarkedCourseIds={state.bookmarkedCourseIds ?? []}
          initialVerifyCode={initialCode}
          onToggleBookmark={handleToggleBookmark}
          onOpenCourse={openCourse}
          onPreviewCourse={(course) => router.push(lessonOnePath(course.slug))}
          onBrowseCatalog={() => router.push('/courses')}
        />
      </main>
      <Footer />
    </div>
  );
}
