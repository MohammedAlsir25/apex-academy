'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loadFullCourseBySlug } from '@/lib/course-loader';
import type { Course } from '@/lib/curriculum-types';
import type { QaEntry } from '@/lib/module-study-data';
import type { EntitlementGrant } from '@/lib/pricing';
import { coursePath, verifyPath } from '@/lib/routes';
import {
  DEFAULT_STATE,
  clearGuestPreviewProgress,
  computeNextStudyStreak,
  fetchUserEntitlements,
  loadGuestPreviewProgress,
  persistCertificateToSupabase,
  persistEnrollmentToSupabase,
  persistMilestoneToSupabase,
  saveGuestPreviewProgress,
  saveLocalState,
  syncStateFromSupabase,
  type AcademyState,
  type CertificateRecord,
  type EnrollmentRecord,
  type ModuleProgressRecord,
} from '@/lib/storage';
import { Header } from './Header';
import { Breadcrumbs } from './Breadcrumbs';
import { Footer } from './Footer';
import BoxLoader from './ui/box-loader';

const CoursePlayer = dynamic(
  () => import('./CoursePlayer').then((m) => m.CoursePlayer),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading workspace"
        className="flex items-center justify-center p-6 py-24"
      >
        <BoxLoader />
      </div>
    ),
  }
);

/**
 * Free Lesson 1 at a real, bookmarkable route:
 * /courses/[slug]/lesson/1 — guest work persists in this browser
 * (same storage as the old homepage preview) and merges into the
 * account on sign-up; signed-in learners open it enrolled.
 */
export function LessonOneClient({ slug }: { slug: string }) {
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [state, setState] = useState<AcademyState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [previewEnrollment, setPreviewEnrollment] = useState<EnrollmentRecord | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadFullCourseBySlug(slug), syncStateFromSupabase()])
      .then(async ([loaded, synced]) => {
        if (!active || !loaded) return;
        let hydrated = synced;
        if (synced.profile.userId) {
          const serverEntitlements = await fetchUserEntitlements(synced.profile.userId);
          if (!active) return;
          const merged = new Map<string, EntitlementGrant>();
          for (const g of synced.entitlements ?? []) merged.set(g.id, g);
          for (const g of serverEntitlements) merged.set(g.id, g);
          hydrated = { ...synced, entitlements: Array.from(merged.values()) };

          // Enroll on arrival (merging any guest Lesson 1 work), exactly
          // as the old homepage preview did for signed-in learners.
          if (!hydrated.enrollments[loaded.id]) {
            const guestProgress = loadGuestPreviewProgress(loaded.id);
            hydrated = {
              ...hydrated,
              studyStreak: computeNextStudyStreak(hydrated.studyStreak),
              enrollments: {
                ...hydrated.enrollments,
                [loaded.id]: guestProgress ?? {
                  courseId: loaded.id,
                  enrolledAt: new Date().toISOString(),
                  currentModuleIndex: 0,
                  modules: {},
                },
              },
            };
            void persistEnrollmentToSupabase(
              loaded.id,
              guestProgress?.currentModuleIndex ?? 0
            );
            if (guestProgress) {
              for (const [moduleId, record] of Object.entries(guestProgress.modules)) {
                void persistMilestoneToSupabase(loaded.id, moduleId, record);
              }
              clearGuestPreviewProgress(loaded.id);
            }
          }
          saveLocalState(hydrated);
        } else {
          setPreviewEnrollment(
            loadGuestPreviewProgress(loaded.id) ?? {
              courseId: loaded.id,
              enrolledAt: new Date().toISOString(),
              currentModuleIndex: 0,
              modules: {},
            }
          );
        }
        setState(hydrated);
        setCourse(loaded);
        setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const updateState = useCallback((updater: (prev: AcademyState) => AcademyState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLocalState(next);
      return next;
    });
  }, []);

  const handleUpdatePreviewProgress = useCallback(
    (
      courseId: string,
      moduleId: string,
      nextRecord: ModuleProgressRecord,
      nextModuleIndex?: number
    ) => {
      setPreviewEnrollment((prev) => {
        const base =
          prev && prev.courseId === courseId
            ? prev
            : {
                courseId,
                enrolledAt: new Date().toISOString(),
                currentModuleIndex: 0,
                modules: {},
              };
        const next: EnrollmentRecord = {
          ...base,
          currentModuleIndex:
            nextModuleIndex !== undefined ? nextModuleIndex : base.currentModuleIndex,
          modules: { ...base.modules, [moduleId]: nextRecord },
        };
        saveGuestPreviewProgress(next);
        return next;
      });
    },
    []
  );

  const handleUpdateModuleProgress = useCallback(
    (
      courseId: string,
      moduleId: string,
      nextRecord: ModuleProgressRecord,
      nextModuleIndex?: number
    ) => {
      updateState((prev) => {
        if (!prev.profile.userId) return prev;
        const existing = prev.enrollments[courseId] ?? {
          courseId,
          enrolledAt: new Date().toISOString(),
          currentModuleIndex: 0,
          modules: {},
        };
        return {
          ...prev,
          enrollments: {
            ...prev.enrollments,
            [courseId]: {
              ...existing,
              currentModuleIndex:
                nextModuleIndex !== undefined
                  ? nextModuleIndex
                  : existing.currentModuleIndex,
              modules: { ...existing.modules, [moduleId]: nextRecord },
            },
          },
        };
      });
      void persistMilestoneToSupabase(courseId, moduleId, nextRecord);
      if (nextModuleIndex !== undefined) {
        void persistEnrollmentToSupabase(courseId, nextModuleIndex);
      }
    },
    [updateState]
  );

  const handleIssueCertificate = useCallback(
    (cert: CertificateRecord) => {
      updateState((prev) =>
        prev.profile.userId
          ? { ...prev, certificates: { ...prev.certificates, [cert.courseId]: cert } }
          : prev
      );
      void persistCertificateToSupabase(cert).then((verifiedCert) => {
        if (verifiedCert) {
          updateState((prev) => ({
            ...prev,
            certificates: { ...prev.certificates, [verifiedCert.courseId]: verifiedCert },
          }));
        }
      });
    },
    [updateState]
  );

  const isAuthenticated = Boolean(state.profile.userId);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-clip">
      <Header
        enrolledCount={Object.keys(state.enrollments).length}
        isAuthenticated={isAuthenticated}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Courses', href: '/courses' },
          ...(course
            ? [{ label: course.title, href: coursePath(course.slug) }]
            : []),
          { label: 'Lesson 1 (free)' },
        ]}
      />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {!ready || !course ? (
          <div
            role="status"
            aria-label="Loading lesson"
            className="flex items-center justify-center p-6 py-24"
          >
            <BoxLoader />
          </div>
        ) : isAuthenticated ? (
          <CoursePlayer
            course={course}
            enrollment={
              state.enrollments[course.id] ?? {
                courseId: course.id,
                enrolledAt: new Date().toISOString(),
                currentModuleIndex: 0,
                modules: {},
              }
            }
            initialLessonIndex={0}
            certificate={state.certificates[course.id]}
            learnerName={state.profile.name}
            studyStreak={state.studyStreak}
            qaPosts={state.qaPosts}
            entitlementGrants={state.entitlements ?? []}
            userId={state.profile.userId}
            onEntitlementGranted={(grant) =>
              updateState((prev) => ({
                ...prev,
                entitlements: [
                  grant,
                  ...(prev.entitlements ?? []).filter((g) => g.id !== grant.id),
                ],
              }))
            }
            onExit={() => router.push(coursePath(course.slug))}
            onUpdateModuleProgress={handleUpdateModuleProgress}
            onRecordStudyActivity={() =>
              updateState((prev) => ({
                ...prev,
                studyStreak: computeNextStudyStreak(prev.studyStreak),
              }))
            }
            onAddQaPost={(moduleId, questionText) =>
              updateState((prev) => {
                if (!prev.profile.userId) return prev;
                const existing = prev.qaPosts[moduleId] ?? [];
                const newEntry: QaEntry = {
                  id: `qa-${Date.now()}`,
                  author: prev.profile.name,
                  role: 'Learner',
                  question: questionText,
                  upvotes: 1,
                  createdAt: new Date().toISOString(),
                };
                return {
                  ...prev,
                  qaPosts: { ...prev.qaPosts, [moduleId]: [newEntry, ...existing] },
                };
              })
            }
            onUpvoteQaPost={(moduleId, post) =>
              updateState((prev) => {
                if (!prev.profile.userId) return prev;
                const existing = prev.qaPosts[moduleId] ?? [];
                const found = existing.find((p) => p.id === post.id);
                const nextList = found
                  ? existing.map((p) =>
                      p.id === post.id ? { ...p, upvotes: p.upvotes + 1 } : p
                    )
                  : [...existing, { ...post, upvotes: post.upvotes + 1 }];
                return { ...prev, qaPosts: { ...prev.qaPosts, [moduleId]: nextList } };
              })
            }
            onIssueCertificate={handleIssueCertificate}
            onViewCertificate={() => router.push(verifyPath())}
          />
        ) : previewEnrollment ? (
          <CoursePlayer
            course={course}
            enrollment={previewEnrollment}
            initialLessonIndex={0}
            learnerName="Guest Preview"
            studyStreak={state.studyStreak}
            qaPosts={state.qaPosts}
            previewMode={true}
            onSignUpToSave={() =>
              router.push(`/signup?enroll=${encodeURIComponent(course.id)}`)
            }
            onExit={() => router.push(coursePath(course.slug))}
            onUpdateModuleProgress={handleUpdatePreviewProgress}
            onRecordStudyActivity={() => {}}
            onAddQaPost={() =>
              router.push(`/signup?enroll=${encodeURIComponent(course.id)}`)
            }
            onUpvoteQaPost={() => {}}
            onIssueCertificate={() =>
              router.push(`/signup?enroll=${encodeURIComponent(course.id)}`)
            }
            onViewCertificate={() =>
              router.push(`/signup?enroll=${encodeURIComponent(course.id)}`)
            }
          />
        ) : (
          <div className="mx-auto max-w-xl px-6 py-24 text-center">
            <p className="text-sm text-[#475569]">
              This lesson could not be loaded.{' '}
              <Link href="/courses" className="font-bold text-[#0056D2] hover:underline">
                Browse all courses
              </Link>
            </p>
          </div>
        )}
      </main>
      {/* Clearance so the fixed mobile action bar never covers the footer */}
      <div className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <Footer />
      </div>
    </div>
  );
}
