'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Play } from 'lucide-react';
import { COURSES, getCourseById, type Course } from '@/lib/curriculum';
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
  fetchUserEntitlements,
  persistCertificateToSupabase,
  persistEnrollmentToSupabase,
  persistMilestoneToSupabase,
  persistProfileToSupabase,
  saveLocalState,
  syncStateFromSupabase,
} from '@/lib/storage';
import { Header, type ActiveView } from './Header';
import { HeroShowcase } from './HeroShowcase';
import { TrustAndRoleMatcher } from './TrustAndRoleMatcher';
import { ScaffoldingSection } from './ScaffoldingSection';
import { CourseCatalog } from './CourseCatalog';
import { CertificationShowcaseSection } from './CertificationShowcaseSection';
import { LearnerOutcomesSection } from './LearnerOutcomesSection';
import { FaqAccordionSection } from './FaqAccordionSection';
import { Footer } from './Footer';
import { SPRING_CRITICALLY_DAMPED, useSafeReducedMotion } from './FluidPrimitives';

const CourseDetailModal = dynamic(
  () => import('./CourseDetailModal').then((m) => m.CourseDetailModal),
  { ssr: false }
);
const CoursePlayer = dynamic(
  () => import('./CoursePlayer').then((m) => m.CoursePlayer),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-[#475569]">Loading interactive workspace...</p>
      </div>
    ),
  }
);
const PortfolioAndCertificates = dynamic(
  () => import('./PortfolioAndCertificates').then((m) => m.PortfolioAndCertificates),
  {
    ssr: false,
    loading: () => (
      <div className="max-w-[1200px] mx-auto px-6 py-20 text-sm font-semibold text-[#475569]">
        Loading verified credentials...
      </div>
    ),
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
  const [accountOpen, setAccountOpen] = useState(false);
  const lastUserIdRef = useRef<string | null>(null);

  const isAuthenticated = Boolean(state.profile.userId);

  const updateState = useCallback((updater: (prev: AcademyState) => AcademyState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLocalState(next);
      return next;
    });
  }, []);

  const enrollCourseImmediately = useCallback(
    (course: Course) => {
      setDetailCourse(null);
      updateState((prev) => {
        if (!prev.profile.userId) return prev;
        if (prev.enrollments[course.id]) {
          return prev;
        }
        return {
          ...prev,
          studyStreak: computeNextStudyStreak(prev.studyStreak),
          enrollments: {
            ...prev.enrollments,
            [course.id]: {
              courseId: course.id,
              enrolledAt: new Date().toISOString(),
              currentModuleIndex: 0,
              modules: {},
            },
          },
        };
      });
      void persistEnrollmentToSupabase(course.id, 0);
      setPlayerCourseId(course.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateState]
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
          const targetCourse = getCourseById(pendingEnrollId);
          if (targetCourse) {
            if (!synced.enrollments[targetCourse.id]) {
              const nextState: AcademyState = {
                ...synced,
                studyStreak: computeNextStudyStreak(synced.studyStreak),
                enrollments: {
                  ...synced.enrollments,
                  [targetCourse.id]: {
                    courseId: targetCourse.id,
                    enrolledAt: new Date().toISOString(),
                    currentModuleIndex: 0,
                    modules: {},
                  },
                },
              };
              setState(nextState);
              saveLocalState(nextState);
              void persistEnrollmentToSupabase(targetCourse.id, 0);
            }
            setPlayerCourseId(targetCourse.id);
            router.replace('/');
          }
        } else {
          router.replace(`/signin?enroll=${encodeURIComponent(pendingEnrollId)}`);
        }
      } else if (pendingPreviewId) {
        const targetCourse = getCourseById(pendingPreviewId);
        if (targetCourse) {
          if (synced.profile.userId) {
            if (!synced.enrollments[targetCourse.id]) {
              const nextState: AcademyState = {
                ...synced,
                studyStreak: computeNextStudyStreak(synced.studyStreak),
                enrollments: {
                  ...synced.enrollments,
                  [targetCourse.id]: {
                    courseId: targetCourse.id,
                    enrolledAt: new Date().toISOString(),
                    currentModuleIndex: 0,
                    modules: {},
                  },
                },
              };
              setState(nextState);
              saveLocalState(nextState);
              void persistEnrollmentToSupabase(targetCourse.id, 0);
            }
            setPlayerCourseId(targetCourse.id);
          } else {
            setPreviewEnrollment({
              courseId: targetCourse.id,
              enrolledAt: new Date().toISOString(),
              currentModuleIndex: 0,
              modules: {},
            });
            setPreviewCourseId(targetCourse.id);
          }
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
        setState(DEFAULT_STATE);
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
  const handleEnrollAndOpen = (course: Course) => {
    if (!state.profile.userId) {
      setDetailCourse(null);
      router.push(`/signin?enroll=${encodeURIComponent(course.id)}`);
      return;
    }
    enrollCourseImmediately(course);
  };

  /**
   * Try-Before-Signup PLG preview: guests launch Lesson 01 live immediately
   * without an account; authenticated learners enroll & launch directly.
   */
  const handlePreviewLessonOne = useCallback(
    (course: Course) => {
      setDetailCourse(null);
      if (state.profile.userId) {
        enrollCourseImmediately(course);
        return;
      }
      setPreviewEnrollment({
        courseId: course.id,
        enrolledAt: new Date().toISOString(),
        currentModuleIndex: 0,
        modules: {},
      });
      setPreviewCourseId(course.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.profile.userId, enrollCourseImmediately]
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
        return {
          ...base,
          currentModuleIndex:
            nextModuleIndex !== undefined ? nextModuleIndex : base.currentModuleIndex,
          modules: {
            ...base.modules,
            [moduleId]: nextRecord,
          },
        };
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
    setDetailCourse(null);
    setState(DEFAULT_STATE);
  };

  // Active full-screen Course Player mode (authenticated OR guest Lesson 01 preview)
  const activePlayerCourse =
    authReady && isAuthenticated && playerCourseId
      ? getCourseById(playerCourseId)
      : undefined;

  const activePreviewCourse =
    authReady && !isAuthenticated && previewCourseId
      ? getCourseById(previewCourseId)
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

        <main className="flex-1">
          {activeView === 'home' && (
            <>
              <HeroShowcase
                onExploreCatalog={() => handleNavigate('home', 'catalog')}
                onLaunchDemoCourse={() => handlePreviewLessonOne(COURSES[0])}
              />
              <TrustAndRoleMatcher
                onPreviewCourse={handlePreviewLessonOne}
                onSelectCourse={(course) => setDetailCourse(course)}
              />
              <ScaffoldingSection />
              <CourseCatalog
                variant="featured"
                enrollments={state.enrollments}
                certificates={state.certificates}
                isAuthenticated={isAuthenticated}
                onSelectCourse={(course) => setDetailCourse(course)}
                onResumeCourse={(course) => handleEnrollAndOpen(course)}
                onPreviewCourse={handlePreviewLessonOne}
              />
              <CertificationShowcaseSection
                onPreviewSampleCourse={() => handlePreviewLessonOne(COURSES[0])}
                onOpenCertificatesView={() => handleNavigate('certificates')}
              />
              <LearnerOutcomesSection onPreviewCourse={handlePreviewLessonOne} />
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
              initialVerifyCode={initialVerifyCode}
              onOpenCourse={(course) => handleEnrollAndOpen(course)}
              onBrowseCatalog={() => handleNavigate('home', 'catalog')}
            />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
      </motion.div>

      {/* Fitts's Law Mobile Thumb-Zone Bar (Compact 56px, combined <=15% mobile viewport cap) */}
      {activeView === 'home' && !hasOpenSheet && (
        <div
          aria-label="Quick actions"
          className="md:hidden fixed inset-x-0 bottom-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] no-print"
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
            onClick={() => handlePreviewLessonOne(COURSES[0])}
            className="tactile-press flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900]" />
            <span>Try Lesson 1 Free</span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {detailCourse && (
          <CourseDetailModal
            key={`detail-${detailCourse.id}`}
            course={detailCourse}
            enrollment={state.enrollments[detailCourse.id]}
            isAuthenticated={isAuthenticated}
            onClose={() => setDetailCourse(null)}
            onEnrollAndOpen={handleEnrollAndOpen}
            onPreviewCourse={handlePreviewLessonOne}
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
    </div>
  );
}
