'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Play } from 'lucide-react';
import { COURSE_CATALOG, getCourseSummaryById } from '@/lib/catalog-index';
import { loadFullCourseById } from '@/lib/course-loader';
import type { Course, CourseSummary } from '@/lib/curriculum-types';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { sanitizeCourseId } from '@/lib/security';
import type { QaEntry } from '@/lib/module-study-data';
import type { EntitlementGrant } from '@/lib/pricing';
import type {
  AcademyState,
  CertificateRecord,
  EnrollmentRecord,
  LearnerProfile,
  ModuleProgressRecord,
} from '@/lib/storage';
import {
  DEFAULT_STATE,
  clearUserLocalCache,
  computeNextStudyStreak,
  clearGuestPreviewProgress,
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
} from '@/lib/storage';
import { Header, type ActiveView } from './Header';
import { HeroShowcase } from './HeroShowcase';
import { TrustAndRoleMatcher } from './TrustAndRoleMatcher';
import { ResumeAndSavedBanner } from './ResumeAndSavedBanner';
import { ScaffoldingSection } from './ScaffoldingSection';
import { SampleCapstoneSection } from './SampleCapstoneSection';
import { CourseCatalog } from './CourseCatalog';
import { CertificationShowcaseSection } from './CertificationShowcaseSection';
import { WhatsIncludedSection } from './WhatsIncludedSection';
import { LearnerOutcomesSection } from './LearnerOutcomesSection';
import { FaqAccordionSection } from './FaqAccordionSection';
import { TwentyAnswersPromoSection } from './TwentyAnswersPromoSection';
import { Footer } from './Footer';
import BoxLoader from './ui/box-loader';
import {
  PortfolioSkeleton,
  SPRING_CRITICALLY_DAMPED,
  useSafeReducedMotion,
} from './FluidPrimitives';

const CourseDetailModal = dynamic(
  () => import('./CourseDetailModal').then((m) => m.CourseDetailModal),
  { ssr: false }
);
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
const PortfolioAndCertificates = dynamic(
  () => import('./PortfolioAndCertificates').then((m) => m.PortfolioAndCertificates),
  {
    ssr: false,
    loading: () => <PortfolioSkeleton />,
  }
);
const AccountModal = dynamic(
  () => import('./AccountModal').then((m) => m.AccountModal),
  { ssr: false }
);

export function ApexAcademyApp() {
  const prefersReducedMotion = useSafeReducedMotion();
  const router = useRouter();
  const [state, setState] = useState<AcademyState>(DEFAULT_STATE);
  const [authReady, setAuthReady] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [initialVerifyCode, setInitialVerifyCode] = useState<string | null>(null);
  const [detailCourse, setDetailCourse] = useState<Course | null>(null);
  const [playerCourseId, setPlayerCourseId] = useState<string | null>(null);
  const [previewCourseId, setPreviewCourseId] = useState<string | null>(null);
  const [previewEnrollment, setPreviewEnrollment] = useState<EnrollmentRecord | null>(null);
  const [loadedCourses, setLoadedCourses] = useState<Record<string, Course>>({});
  const [loadingCourseId, setLoadingCourseId] = useState<string | null>(null);
  const [lessonChunkLoading, setLessonChunkLoading] = useState(false);
  const [catalogSavedOnly, setCatalogSavedOnly] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const lastUserIdRef = useRef<string | null>(null);

  // Mobile sticky CTA appears only once the hero CTA has scrolled away,
  // so the same action is never duplicated in one viewport.
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 720);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const handleToggleBookmark = useCallback(
    (courseId: string) => {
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
    },
    []
  );

  const handleOpenCourseDetail = useCallback(
    async (summary: CourseSummary | Course) => {
      const full = await ensureFullCourseLoaded(summary.id);
      if (full) {
        setDetailCourse(full);
      }
    },
    [ensureFullCourseLoaded]
  );

  const enrollCourseImmediately = useCallback(
    async (courseSummary: CourseSummary | Course) => {
      setDetailCourse(null);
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

      // APEX-12: carry any guest Lesson 1 work saved in this browser into
      // the new account enrollment instead of discarding it at signup.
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

  // Hydrate Supabase session, handle ?verify= and post-login ?enroll= intent, and subscribe to auth state changes
  useEffect(() => {
    let active = true;
    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const verifyParam = params?.get('verify');
    const viewParam = params?.get('view');
    const pendingEnrollId = sanitizeCourseId(params?.get('enroll'));
    const pendingPreviewId = sanitizeCourseId(params?.get('preview'));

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

      if (hydratedState.profile.userId && typeof window !== 'undefined') {
        const welcomeFlagKey = `apex_welcome_dispatched_${hydratedState.profile.userId}`;
        if (!window.localStorage.getItem(welcomeFlagKey)) {
          window.localStorage.setItem(welcomeFlagKey, '1');
          void fetch('/api/notifications/dispatch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventType: 'welcome' }),
          }).catch(() => undefined);
        }
      }

      if (verifyParam) {
        setInitialVerifyCode(verifyParam);
        setActiveView('certificates');
      } else if (viewParam === 'portfolio' || viewParam === 'certificates') {
        setActiveView(viewParam);
      }

      if (pendingEnrollId) {
        if (synced.profile.userId) {
          const targetSummary = getCourseSummaryById(pendingEnrollId);
          if (targetSummary) {
            setLessonChunkLoading(true);
            void loadFullCourseById(pendingEnrollId)
              .then((targetCourse) => {
                if (!active || !targetCourse) return;
                setLoadedCourses((prev) => ({ ...prev, [targetCourse.id]: targetCourse }));
                const guestProgress = loadGuestPreviewProgress(targetCourse.id);
                setState((prev) => {
                  if (prev.enrollments[targetCourse.id]) return prev;
                  const next: AcademyState = {
                    ...prev,
                    studyStreak: computeNextStudyStreak(prev.studyStreak),
                    enrollments: {
                      ...prev.enrollments,
                      [targetCourse.id]: guestProgress ?? {
                        courseId: targetCourse.id,
                        enrolledAt: new Date().toISOString(),
                        currentModuleIndex: 0,
                        modules: {},
                      },
                    },
                  };
                  saveLocalState(next);
                  return next;
                });
                void persistEnrollmentToSupabase(
                  targetCourse.id,
                  guestProgress?.currentModuleIndex ?? 0
                );
                if (guestProgress) {
                  for (const [moduleId, record] of Object.entries(
                    guestProgress.modules
                  )) {
                    void persistMilestoneToSupabase(targetCourse.id, moduleId, record);
                  }
                  clearGuestPreviewProgress(targetCourse.id);
                }
                setPlayerCourseId(targetCourse.id);
              })
              .finally(() => {
                if (active) setLessonChunkLoading(false);
              });
            router.replace('/');
          }
        } else {
          router.replace(`/signin?enroll=${encodeURIComponent(pendingEnrollId)}`);
        }
      } else if (pendingPreviewId) {
        const targetSummary = getCourseSummaryById(pendingPreviewId);
        if (targetSummary) {
          setLessonChunkLoading(true);
          void loadFullCourseById(pendingPreviewId)
            .then((targetCourse) => {
              if (!active || !targetCourse) return;
              setLoadedCourses((prev) => ({ ...prev, [targetCourse.id]: targetCourse }));
              if (synced.profile.userId) {
                setPlayerCourseId(targetCourse.id);
              } else {
                setPreviewEnrollment(
                  loadGuestPreviewProgress(targetCourse.id) ?? {
                    courseId: targetCourse.id,
                    enrolledAt: new Date().toISOString(),
                    currentModuleIndex: 0,
                    modules: {},
                  }
                );
                setPreviewCourseId(targetCourse.id);
              }
            })
            .finally(() => {
              if (active) setLessonChunkLoading(false);
            });
          router.replace('/');
        }
      }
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
        setDetailCourse(null);
        setState({ ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() });
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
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
  }, [router]);

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    setPlayerCourseId(null);
    setPreviewCourseId(null);
    setActiveView(view);
    if (view === 'home' && sectionId) {
      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  /**
   * Account-gated enrollment for full 12-lesson workspace & saving:
   * authenticated users enroll directly; guests route to sign-in.
   */
  const handleEnrollAndOpen = useCallback(
    (course: CourseSummary | Course) => {
      if (!state.profile.userId) {
        setDetailCourse(null);
        router.push(`/signin?enroll=${encodeURIComponent(course.id)}`);
        return;
      }
      void enrollCourseImmediately(course);
    },
    [state.profile.userId, router, enrollCourseImmediately]
  );

  /**
   * Direct lesson launch: opens Lesson 01 directly after loading workspace chunks over Apple Glass cubes.
   */
  const handlePreviewLessonOne = useCallback(
    async (course: CourseSummary | Course) => {
      setDetailCourse(null);
      if (state.profile.userId) {
        await enrollCourseImmediately(course);
        return;
      }
      const needsChunkFetch = !loadedCourses[course.id];
      if (needsChunkFetch) {
        setLessonChunkLoading(true);
      }
      let full: Course | undefined;
      try {
        full = await ensureFullCourseLoaded(course.id);
      } finally {
        if (needsChunkFetch) {
          setLessonChunkLoading(false);
        }
      }
      if (!full) return;

      setPreviewEnrollment(
        loadGuestPreviewProgress(full.id) ?? {
          courseId: full.id,
          enrolledAt: new Date().toISOString(),
          currentModuleIndex: 0,
          modules: {},
        }
      );
      setPreviewCourseId(full.id);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    },
    [
      state.profile.userId,
      enrollCourseImmediately,
      ensureFullCourseLoaded,
      loadedCourses,
      prefersReducedMotion,
    ]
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

  const handleEntitlementGranted = useCallback(
    (grant: EntitlementGrant) => {
      updateState((prev) => ({
        ...prev,
        entitlements: [
          grant,
          ...(prev.entitlements ?? []).filter((g) => g.id !== grant.id),
        ],
      }));
    },
    [updateState]
  );

  const handleSignedOut = () => {
    clearUserLocalCache(lastUserIdRef.current);
    lastUserIdRef.current = null;
    setPlayerCourseId(null);
    setDetailCourse(null);
    setState({ ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() });
  };

  // Active full-screen Course Player mode (authenticated OR guest Lesson 01 preview)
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
      <CoursePlayer
        course={activePlayerCourse}
        enrollment={enrollment}
        certificate={state.certificates[activePlayerCourse.id]}
        learnerName={state.profile.name}
        studyStreak={state.studyStreak}
        qaPosts={state.qaPosts}
        entitlementGrants={state.entitlements ?? []}
        userId={state.profile.userId}
        onEntitlementGranted={handleEntitlementGranted}
        onExit={() => setPlayerCourseId(null)}
        onUpdateModuleProgress={handleUpdateModuleProgress}
        onRecordStudyActivity={handleRecordStudyActivity}
        onAddQaPost={handleAddQaPost}
        onUpvoteQaPost={handleUpvoteQaPost}
        onIssueCertificate={handleIssueCertificate}
        onViewCertificate={() => {
          setPlayerCourseId(null);
          setActiveView('certificates');
        }}
      />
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

  const hasOpenSheet = Boolean(detailCourse) || accountOpen;
  const flagshipCourse = getCourseSummaryById('python-programming-mastery') ?? COURSE_CATALOG[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] text-[#0F172A] overflow-x-clip">
      <motion.div
        animate={
          hasOpenSheet && !prefersReducedMotion
            ? { scale: 0.985, borderRadius: '20px' }
            : { scale: 1, borderRadius: '0px' }
        }
        transition={SPRING_CRITICALLY_DAMPED}
        className="min-h-screen flex flex-col bg-[#F8FAFC] origin-top overflow-x-clip"
      >
        <Header
          activeView={activeView}
          onNavigate={handleNavigate}
          onOpenAccount={() => setAccountOpen(true)}
          enrolledCount={Object.keys(state.enrollments).length}
          learnerName={state.profile.name}
          isAuthenticated={isAuthenticated}
        />

        <main id="main-content" className="flex-1">
          {activeView === 'home' && (
            <>
              {/* APEX-26 order: hero (free Lesson 1) -> product proof ->
                  how it works -> sample final project -> trust/guarantee ->
                  pricing -> FAQ. Instructor section deferred (APEX-24). */}
              <HeroShowcase
                onExploreCatalog={() => handleNavigate('home', 'catalog')}
                onLaunchDemoCourse={() => void handlePreviewLessonOne(flagshipCourse)}
              />
              <ResumeAndSavedBanner
                enrollments={state.enrollments}
                certificates={state.certificates}
                bookmarkedCourseIds={bookmarkedCourseIds}
                learnerName={state.profile.name}
                isAuthenticated={isAuthenticated}
                loadingCourseId={loadingCourseId}
                onResumeCourse={handleEnrollAndOpen}
                onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
                onToggleBookmark={handleToggleBookmark}
                onJumpToSavedCatalog={() => {
                  setCatalogSavedOnly(true);
                  handleNavigate('home', 'catalog');
                }}
              />
              {/* Product proof: the concrete project each course finishes */}
              <LearnerOutcomesSection
                onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
              />
              <TrustAndRoleMatcher
                bookmarkedCourseIds={bookmarkedCourseIds}
                onToggleBookmark={handleToggleBookmark}
                onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
                onSelectCourse={(course) => void handleOpenCourseDetail(course)}
              />
              <CourseCatalog
                variant="featured"
                enrollments={state.enrollments}
                certificates={state.certificates}
                bookmarkedCourseIds={bookmarkedCourseIds}
                savedOnly={catalogSavedOnly}
                loadingCourseId={loadingCourseId}
                onSavedOnlyChange={setCatalogSavedOnly}
                onToggleBookmark={handleToggleBookmark}
                isAuthenticated={isAuthenticated}
                onSelectCourse={(course) => void handleOpenCourseDetail(course)}
                onResumeCourse={handleEnrollAndOpen}
                onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
              />
              {/* APEX-29: secondary 20 Answers entry point — below the
                  product proof and catalogue, never above the free
                  Lesson 1 CTA. */}
              <TwentyAnswersPromoSection variant="homepage" />
              {/* How it works */}
              <ScaffoldingSection />
              {/* Sample final project + scoring sheet (APEX-19) */}
              <SampleCapstoneSection
                onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
              />
              {/* Trust: sample credential + public verification */}
              <CertificationShowcaseSection
                onOpenCertificatesView={() => handleNavigate('certificates')}
              />
              {/* Guarantee, then pricing in plain terms */}
              <WhatsIncludedSection />
              <FaqAccordionSection />
            </>
          )}

          {(activeView === 'portfolio' || activeView === 'certificates') && (
            <PortfolioAndCertificates
              mode={activeView}
              isAuthenticated={isAuthenticated}
              learnerName={state.profile.name}
              learnerHeadline={state.profile.headline}
              enrollments={state.enrollments}
              certificates={state.certificates}
              bookmarkedCourseIds={bookmarkedCourseIds}
              initialVerifyCode={initialVerifyCode}
              onToggleBookmark={handleToggleBookmark}
              onOpenCourse={handleEnrollAndOpen}
              onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
              onBrowseCatalog={() => handleNavigate('home', 'catalog')}
            />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
      </motion.div>

      {/* Fitts's Law Mobile Thumb-Zone Bar (Compact 56px, combined <=15% mobile viewport cap) */}
      {activeView === 'home' && !hasOpenSheet && pastHero && (
        <div
          aria-label="Quick actions"
          className="md:hidden fixed inset-x-0 bottom-0 z-30 h-[calc(3.5rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] bg-white border-t border-slate-200 px-4 flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] no-print"
        >
          <button
            type="button"
            onClick={() => handleNavigate('home', 'catalog')}
            className="tactile-press min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-[#F8FAFC] text-[#0F172A] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#0056D2]" />
            <span>Courses</span>
          </button>

          <button
            type="button"
            onClick={() => void handlePreviewLessonOne(flagshipCourse)}
            data-testid="mobile-try-lesson-free"
            className="tactile-press flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900]" />
            <span>Try Lesson 1 free — no sign-up</span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {detailCourse && (
          <CourseDetailModal
            key={`detail-${detailCourse.id}`}
            course={detailCourse}
            enrollment={state.enrollments[detailCourse.id]}
            isBookmarked={bookmarkedCourseIds.includes(detailCourse.id)}
            onToggleBookmark={() => handleToggleBookmark(detailCourse.id)}
            isAuthenticated={isAuthenticated}
            onClose={() => setDetailCourse(null)}
            onEnrollAndOpen={handleEnrollAndOpen}
            onPreviewCourse={(course) => void handlePreviewLessonOne(course)}
          />
        )}
      </AnimatePresence>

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
            onExploreCatalog={() => handleNavigate('home', 'catalog')}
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
