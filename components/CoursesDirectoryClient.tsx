'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { getCourseById, type Course, type DisciplineTrack } from '@/lib/curriculum';
import type { QaEntry } from '@/lib/module-study-data';
import type { EntitlementGrant } from '@/lib/pricing';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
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
  type AcademyState,
  type CertificateRecord,
  type EnrollmentRecord,
  type LearnerProfile,
  type ModuleProgressRecord,
} from '@/lib/storage';
import { Header, type ActiveView } from './Header';
import { CourseCatalog } from './CourseCatalog';
import { CoursePlayer } from './CoursePlayer';
import { AccountModal } from './AccountModal';
import { Footer } from './Footer';
import { SPRING_CRITICALLY_DAMPED, useSafeReducedMotion } from './FluidPrimitives';

interface CoursesDirectoryClientProps {
  initialTrack?: 'All Tracks' | DisciplineTrack;
}

export function CoursesDirectoryClient({
  initialTrack = 'All Tracks',
}: CoursesDirectoryClientProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const router = useRouter();
  const [state, setState] = useState<AcademyState>(DEFAULT_STATE);
  const [authReady, setAuthReady] = useState(false);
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
        setState(DEFAULT_STATE);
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
    (course: Course) => {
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

  const handleResumeCourse = (course: Course) => {
    if (!state.profile.userId) {
      router.push(`/signin?enroll=${encodeURIComponent(course.id)}`);
      return;
    }
    enrollCourseImmediately(course);
  };

  const handlePreviewLessonOne = useCallback(
    (course: Course) => {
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
    setState(DEFAULT_STATE);
  };

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    if (view === 'portfolio' || view === 'certificates') {
      router.push(`/?view=${view}`);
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
          router.push('/?view=certificates');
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

        <main className="flex-1">
          <div className="bg-white border-b border-slate-200">
            <div className="max-w-[1200px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-semibold text-[#475569] hover:text-[#0F172A]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
              <Link
                href="/pricing"
                className="font-bold text-[#0056D2] hover:text-[#0041A3]"
              >
                Unlock all 14 courses with Apex Pro →
              </Link>
            </div>
          </div>

          <CourseCatalog
            key={initialTrack}
            variant="full"
            initialTrack={initialTrack}
            enrollments={state.enrollments}
            certificates={state.certificates}
            isAuthenticated={isAuthenticated}
            onResumeCourse={handleResumeCourse}
            onPreviewCourse={handlePreviewLessonOne}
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
    </div>
  );
}
