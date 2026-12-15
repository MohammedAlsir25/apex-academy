'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import { loadFullCourseById } from '@/lib/course-loader';
import type { Course, CourseSummary, DisciplineTrack } from '@/lib/curriculum-types';
import type { QaEntry } from '@/lib/module-study-data';
import type { EntitlementGrant } from '@/lib/pricing';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  DEFAULT_STATE,
  clearGuestPreviewProgress,
  clearUserLocalCache,
  computeNextStudyStreak,
  fetchUserEntitlements,
  loadGuestBookmarks,
  loadGuestPreviewProgress,
  persistCertificateToSupabase,
  persistEnrollmentToSupabase,
  persistMilestoneToSupabase,
  persistProfileToSupabase,
  saveGuestBookmarks,
  saveGuestPreviewProgress,
  saveLocalState,
  syncStateFromSupabase,
  type AcademyState,
  type CertificateRecord,
  type EnrollmentRecord,
  type LearnerProfile,
  type ModuleProgressRecord,
} from '@/lib/storage';
import { Header, type ActiveView } from './Header';
import { Breadcrumbs } from './Breadcrumbs';
import { coursePath, lessonOnePath, verifyPath } from '@/lib/routes';
import { ResumeAndSavedBanner } from './ResumeAndSavedBanner';
import { CourseCatalog } from './CourseCatalog';
import { TwentyAnswersPromoSection } from './TwentyAnswersPromoSection';
import { Footer } from './Footer';
import BoxLoader from './ui/box-loader';
import { SPRING_CRITICALLY_DAMPED, useSafeReducedMotion } from './FluidPrimitives';

const CoursePlayer = dynamic(
  () => import('./CoursePlayer').then((m) => m.CoursePlayer),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading workspace"
        className="fixed inset-0 z-50 apple-glass-overlay flex items-center justify-center p-6"
      >
        <BoxLoader />
      </div>
    ),
  }
);
const AccountModal = dynamic(
  () => import('./AccountModal').then((m) => m.AccountModal),
  { ssr: false }
);

interface CoursesDirectoryClientProps {
  initialTrack?: 'All Pathways' | DisciplineTrack;
}

export function CoursesDirectoryClient({
  initialTrack = 'All Pathways',
}: CoursesDirectoryClientProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const router = useRouter();
  const [state, setState] = useState<AcademyState>(DEFAULT_STATE);
  const [authReady, setAuthReady] = useState(false);
  const [playerCourseId, setPlayerCourseId] = useState<string | null>(null);
  const [previewCourseId, setPreviewCourseId] = useState<string | null>(null);
  const [previewEnrollment, setPreviewEnrollment] = useState<EnrollmentRecord | null>(null);
  const [loadedCourses, setLoadedCourses] = useState<Record<string, Course>>({});
  const [loadingCourseId, setLoadingCourseId] = useState<string | null>(null);
  const [lessonChunkLoading, setLessonChunkLoading] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const lastUserIdRef = useRef<string | null>(null);

  const isAuthenticated = Boolean(state.profile.userId);
  const bookmarkedCourseIds = state.bookmarkedCourseIds ?? [];

  const updateState = useCallback((updater: (prev: AcademyState) => AcademyState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLocalState(next);
      return next;
    });
  }, []);

  const ensureFullCourseLoaded = useCallback(
    async (courseId: string): Promise<Course | undefined> => {
      if (loadedCourses[courseId]) return loadedCourses[courseId];
      setLoadingCourseId(courseId);
      try {
        const loaded = await loadFullCourseById(courseId);
        if (loaded) {
          setLoadedCourses((prev) => ({ ...prev, [loaded.id]: loaded }));
        }
        return loaded;
      } finally {
        setLoadingCourseId((cur) => (cur === courseId ? null : cur));
      }
    },
    [loadedCourses]
  );

  const handleToggleBookmark = useCallback((courseId: string) => {
    setState((prev) => {
      const current = prev.bookmarkedCourseIds ?? [];
      const exists = current.includes(courseId);
      const nextBookmarks = exists
        ? current.filter((id) => id !== courseId)
        : [courseId, ...current];
      saveGuestBookmarks(nextBookmarks);
      const nextState: AcademyState = {
        ...prev,
        bookmarkedCourseIds: nextBookmarks,
      };
      if (prev.profile.userId) {
        saveLocalState(nextState);
      }
      return nextState;
    });
  }, []);

  useEffect(() => {
    let active = true;

    syncStateFromSupabase().then(async (synced) => {
      if (!active) return;
      lastUserIdRef.current = synced.profile.userId;

      let hydratedState = synced;
      if (synced.profile.userId) {
        const serverEntitlements = await fetchUserEntitlements(synced.profile.userId);
        if (!active) return;
        const mergedMap = new Map<string, EntitlementGrant>();
        for (const g of synced.entitlements ?? []) {
          mergedMap.set(g.id, g);
        }
        for (const g of serverEntitlements) {
          mergedMap.set(g.id, g);
        }
        hydratedState = {
          ...synced,
          entitlements: Array.from(mergedMap.values()),
        };
        saveLocalState(hydratedState);
      }

      setState(hydratedState);
      setAuthReady(true);
    });

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured) {
      return () => {
        active = false;
      };
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        clearUserLocalCache(lastUserIdRef.current);
        lastUserIdRef.current = null;
        setPlayerCourseId(null);
        setState({ ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() });
      } else if (
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED' ||
        event === 'TOKEN_REFRESHED'
      ) {
        syncStateFromSupabase().then(async (synced) => {
          if (!active) return;
          lastUserIdRef.current = synced.profile.userId;
          if (synced.profile.userId) {
            const serverEntitlements = await fetchUserEntitlements(synced.profile.userId);
            if (!active) return;
            const mergedMap = new Map<string, EntitlementGrant>();
            for (const g of synced.entitlements ?? []) {
              mergedMap.set(g.id, g);
            }
            for (const g of serverEntitlements) {
              mergedMap.set(g.id, g);
            }
            const nextSynced: AcademyState = {
              ...synced,
              entitlements: Array.from(mergedMap.values()),
            };
            saveLocalState(nextSynced);
            setState(nextSynced);
            return;
          }
          setState(synced);
        });
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const enrollCourseImmediately = useCallback(
    async (courseSummary: CourseSummary | Course) => {
      const needsChunkFetch = !loadedCourses[courseSummary.id];
      if (needsChunkFetch) {
        setLessonChunkLoading(true);
      }
      let full: Course | undefined;
      try {
        full = await ensureFullCourseLoaded(courseSummary.id);
      } finally {
        if (needsChunkFetch) {
          setLessonChunkLoading(false);
        }
      }
      if (!full) return;

      // APEX-12: carry guest Lesson 1 work saved in this browser into the
      // account enrollment instead of discarding it at signup.
      const guestProgress = loadGuestPreviewProgress(full.id);
      updateState((prev) => {
        if (!prev.profile.userId) return prev;
        if (prev.enrollments[full.id]) {
          return prev;
        }
        return {
          ...prev,
          studyStreak: computeNextStudyStreak(prev.studyStreak),
          enrollments: {
            ...prev.enrollments,
            [full.id]: guestProgress ?? {
              courseId: full.id,
              enrolledAt: new Date().toISOString(),
              currentModuleIndex: 0,
              modules: {},
            },
          },
        };
      });
      void persistEnrollmentToSupabase(
        full.id,
        guestProgress?.currentModuleIndex ?? 0
      );
      if (guestProgress) {
        for (const [moduleId, record] of Object.entries(guestProgress.modules)) {
          void persistMilestoneToSupabase(full.id, moduleId, record);
        }
        clearGuestPreviewProgress(full.id);
      }
      setPlayerCourseId(full.id);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    },
    [ensureFullCourseLoaded, loadedCourses, prefersReducedMotion, updateState]
  );

  const handleResumeCourse = (course: CourseSummary) => {
    if (!state.profile.userId) {
      router.push(`/signin?enroll=${encodeURIComponent(course.id)}`);
      return;
    }
    void enrollCourseImmediately(course);
  };

  const handlePreviewLessonOne = useCallback(
    (course: CourseSummary) => {
      router.push(lessonOnePath(course.slug));
    },
    [router]
  );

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
          modules: {
            ...base.modules,
            [moduleId]: nextRecord,
          },
        };
        // APEX-12: guest work persists in this browser only (localStorage)
        // until a free account is created, when it is merged in above.
        saveGuestPreviewProgress(next);
        return next;
      });
    },
    []
  );

  const handleRecordStudyActivity = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      studyStreak: computeNextStudyStreak(prev.studyStreak),
    }));
  }, [updateState]);

  const handleAddQaPost = useCallback(
    (moduleId: string, questionText: string) => {
      updateState((prev) => {
        if (!prev.profile.userId) return prev;
        const existing = prev.qaPosts[moduleId] ?? [];
        const newEntry = {
          id: `qa-${Date.now()}`,
          author: prev.profile.name,
          role: 'Learner' as const,
          question: questionText,
          upvotes: 1,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          qaPosts: {
            ...prev.qaPosts,
            [moduleId]: [newEntry, ...existing],
          },
        };
      });
    },
    [updateState]
  );

  const handleUpvoteQaPost = useCallback(
    (moduleId: string, post: QaEntry) => {
      updateState((prev) => {
        if (!prev.profile.userId) return prev;
        const existing = prev.qaPosts[moduleId] ?? [];
        const found = existing.find((p) => p.id === post.id);
        const nextList = found
          ? existing.map((p) =>
              p.id === post.id ? { ...p, upvotes: p.upvotes + 1 } : p
            )
          : [...existing, { ...post, upvotes: post.upvotes + 1 }];
        return {
          ...prev,
          qaPosts: {
            ...prev.qaPosts,
            [moduleId]: nextList,
          },
        };
      });
    },
    [updateState]
  );

  const handleUpdateModuleProgress = (
    courseId: string,
    moduleId: string,
    nextRecord: ModuleProgressRecord,
    nextModuleIndex?: number
  ) => {
    if (!state.profile.userId) return;

    updateState((prev) => {
      const existing = prev.enrollments[courseId] ?? {
        courseId,
        enrolledAt: new Date().toISOString(),
        currentModuleIndex: 0,
        modules: {},
      };
      const updatedIndex =
        nextModuleIndex !== undefined ? nextModuleIndex : existing.currentModuleIndex;

      return {
        ...prev,
        enrollments: {
          ...prev.enrollments,
          [courseId]: {
            ...existing,
            currentModuleIndex: updatedIndex,
            modules: {
              ...existing.modules,
              [moduleId]: nextRecord,
            },
          },
        },
      };
    });

    void persistMilestoneToSupabase(courseId, moduleId, nextRecord);
    if (nextModuleIndex !== undefined) {
      void persistEnrollmentToSupabase(courseId, nextModuleIndex);
    }
  };

  const handleIssueCertificate = (cert: CertificateRecord) => {
    if (!state.profile.userId) return;
    updateState((prev) => ({
      ...prev,
      certificates: {
        ...prev.certificates,
        [cert.courseId]: cert,
      },
    }));
    void persistCertificateToSupabase(cert).then((verifiedCert) => {
      if (verifiedCert) {
        updateState((prev) => ({
          ...prev,
          certificates: {
            ...prev.certificates,
            [verifiedCert.courseId]: verifiedCert,
          },
        }));
      }
    });
  };

  const handleUpdateProfile = (profile: LearnerProfile) => {
    updateState((prev) => ({
      ...prev,
      profile,
    }));
    void persistProfileToSupabase(profile);
  };

  const handleSignedOut = () => {
    clearUserLocalCache(lastUserIdRef.current);
    lastUserIdRef.current = null;
    setPlayerCourseId(null);
    setState({ ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() });
  };

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    if (view === 'certificates') {
      router.push(verifyPath());
      return;
    }
    if (view === 'portfolio') {
      router.push('/?view=portfolio');
      return;
    }
    if (sectionId) {
      router.push(`/#${sectionId}`);
      return;
    }
    router.push('/');
  };

  const activePlayerCourse =
    authReady && isAuthenticated && playerCourseId
      ? loadedCourses[playerCourseId]
      : undefined;

  const activePreviewCourse =
    authReady && !isAuthenticated && previewCourseId
      ? loadedCourses[previewCourseId]
      : undefined;

  if (activePlayerCourse) {
    const enrollment = state.enrollments[activePlayerCourse.id] ?? {
      courseId: activePlayerCourse.id,
      enrolledAt: new Date().toISOString(),
      currentModuleIndex: 0,
      modules: {},
    };

    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] overflow-x-clip">
        <Header
          onNavigate={handleNavigate}
          onOpenAccount={() => setAccountOpen(true)}
          enrolledCount={Object.keys(state.enrollments).length}
          isAuthenticated={isAuthenticated}
        />
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Courses', href: '/courses' },
            { label: activePlayerCourse.title, href: coursePath(activePlayerCourse.slug) },
            { label: `Lesson ${(enrollment.currentModuleIndex ?? 0) + 1}` },
          ]}
        />
        <main id="main-content" tabIndex={-1} className="flex-1">
      <CoursePlayer
        course={activePlayerCourse}
        enrollment={enrollment}
        certificate={state.certificates[activePlayerCourse.id]}
        learnerName={state.profile.name}
        studyStreak={state.studyStreak}
        qaPosts={state.qaPosts}
        entitlementGrants={state.entitlements ?? []}
        userId={state.profile.userId}
        onExit={() => setPlayerCourseId(null)}
        onUpdateModuleProgress={handleUpdateModuleProgress}
        onRecordStudyActivity={handleRecordStudyActivity}
        onAddQaPost={handleAddQaPost}
        onUpvoteQaPost={handleUpvoteQaPost}
        onIssueCertificate={handleIssueCertificate}
        onViewCertificate={() => {
          router.push(verifyPath());
        }}
      />
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    );
  }

  if (activePreviewCourse && previewEnrollment) {
    return (
      <CoursePlayer
        course={activePreviewCourse}
        enrollment={previewEnrollment}
        learnerName="Guest Preview"
        studyStreak={state.studyStreak}
        qaPosts={state.qaPosts}
        previewMode={true}
        onSignUpToSave={() => {
          router.push(`/signup?enroll=${encodeURIComponent(activePreviewCourse.id)}`);
        }}
        onExit={() => {
          setPreviewCourseId(null);
          setPreviewEnrollment(null);
        }}
        onUpdateModuleProgress={handleUpdatePreviewProgress}
        onRecordStudyActivity={() => {}}
        onAddQaPost={() => {
          router.push(`/signup?enroll=${encodeURIComponent(activePreviewCourse.id)}`);
        }}
        onUpvoteQaPost={() => {}}
        onIssueCertificate={() => {
          router.push(`/signup?enroll=${encodeURIComponent(activePreviewCourse.id)}`);
        }}
        onViewCertificate={() => {
          router.push(`/signup?enroll=${encodeURIComponent(activePreviewCourse.id)}`);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] text-[#0F172A] overflow-x-clip">
      <motion.div
        animate={
          accountOpen && !prefersReducedMotion
            ? { scale: 0.985, borderRadius: '20px' }
            : { scale: 1, borderRadius: '0px' }
        }
        transition={SPRING_CRITICALLY_DAMPED}
        className="min-h-screen flex flex-col bg-[#F8FAFC] origin-top overflow-x-clip"
      >
        <Header
          activeView="home"
          currentRoute="courses"
          onNavigate={handleNavigate}
          onOpenAccount={() => setAccountOpen(true)}
          enrolledCount={Object.keys(state.enrollments).length}
          learnerName={state.profile.name}
          isAuthenticated={isAuthenticated}
        />

        <main id="main-content" tabIndex={-1} className="flex-1">
          <div className="bg-white border-b border-slate-200">
            <div className="max-w-[1200px] mx-auto px-5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#475569] hover:text-[#0F172A]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-[44px] items-center font-bold text-[#0056D2] hover:text-[#0041A3]"
              >
                Start 7-day free trial on Apex Plus →
              </Link>
            </div>
          </div>

          <ResumeAndSavedBanner
            enrollments={state.enrollments}
            certificates={state.certificates}
            bookmarkedCourseIds={bookmarkedCourseIds}
            isAuthenticated={isAuthenticated}
            loadingCourseId={loadingCourseId}
            onResumeCourse={handleResumeCourse}
            onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
            onToggleBookmark={handleToggleBookmark}
            onJumpToSavedCatalog={() => {
              setSavedOnly(true);
              document.getElementById('catalog')?.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
              });
            }}
          />

          <CourseCatalog
            key={initialTrack}
            variant="full"
            initialTrack={initialTrack}
            enrollments={state.enrollments}
            certificates={state.certificates}
            bookmarkedCourseIds={bookmarkedCourseIds}
            savedOnly={savedOnly}
            loadingCourseId={loadingCourseId}
            onSavedOnlyChange={setSavedOnly}
            onToggleBookmark={handleToggleBookmark}
            isAuthenticated={isAuthenticated}
            onResumeCourse={handleResumeCourse}
            onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
          />

          {/* APEX-29: pathway/catalogue entry point to 20 Answers,
              pre-selecting the pathway the visitor was browsing. */}
          <TwentyAnswersPromoSection
            variant="catalogue"
            track={initialTrack === 'All Pathways' ? null : initialTrack}
          />
        </main>

        <Footer onNavigate={handleNavigate} />
      </motion.div>

      <AnimatePresence>
        {accountOpen && (
          <AccountModal
            key="account-sheet"
            profile={state.profile}
            certificateCount={Object.keys(state.certificates).length}
            enrolledCount={Object.keys(state.enrollments).length}
            onUpdateProfile={handleUpdateProfile}
            onClose={() => setAccountOpen(false)}
            onSignedOut={handleSignedOut}
            onViewCertificates={() => handleNavigate('certificates')}
            onExploreCatalog={() => setAccountOpen(false)}
          />
        )}
      </AnimatePresence>

      {lessonChunkLoading && (
        <div
          role="status"
          aria-label="Loading lesson"
          data-testid="lesson-chunk-loader"
          className="fixed inset-0 z-50 apple-glass-overlay flex items-center justify-center p-6"
        >
          <BoxLoader />
        </div>
      )}
    </div>
  );
}
