'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  GraduationCap,
  Play,
  Search,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { COURSE_CATALOG, getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary, DisciplineTrack } from '@/lib/curriculum-types';
import { COURSE_SKILLS_VERIFIED } from '@/lib/module-study-data';
import {
  buildCapstoneReadmeMarkdown,
  buildEmployerSharePost,
  downloadMarkdownFile,
} from '@/lib/included-templates';
import { isSafeHttpUrl, isValidVerificationCode } from '@/lib/security';
import type { CertificateRecord, EnrollmentRecord } from '@/lib/storage';
import {
  getSampleCertificateByCode,
  SAMPLE_COURSE_CERT,
} from '@/lib/sample-credentials';
import { CertificateCard } from './CertificateCredential';
import { CertificateDisplay } from './CertificateDisplay';
import {
  AWSMD_EASE,
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
  useSafeReducedMotion,
} from './FluidPrimitives';

interface PortfolioAndCertificatesProps {
  mode: 'portfolio' | 'certificates';
  isAuthenticated: boolean;
  learnerName: string;
  learnerHeadline: string;
  enrollments: Record<string, EnrollmentRecord>;
  certificates: Record<string, CertificateRecord>;
  bookmarkedCourseIds?: string[];
  initialVerifyCode?: string | null;
  onToggleBookmark?: (courseId: string) => void;
  onOpenCourse: (course: CourseSummary) => void;
  onPreviewCourse?: (course: CourseSummary) => void;
  onBrowseCatalog: () => void;
}

export function PortfolioAndCertificates({
  mode,
  isAuthenticated,
  learnerName,
  learnerHeadline,
  enrollments,
  certificates,
  bookmarkedCourseIds = [],
  initialVerifyCode,
  onToggleBookmark,
  onOpenCourse,
  onPreviewCourse,
  onBrowseCatalog,
}: PortfolioAndCertificatesProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const certificateList = Object.values(certificates);
  const [selectedCertId, setSelectedCertId] = useState<string>(
    certificateList[0]?.courseId ?? ''
  );
  const [verifyQuery, setVerifyQuery] = useState<string>(initialVerifyCode ?? '');
  const [activeDiplomaTrack, setActiveDiplomaTrack] = useState<string | null>(null);
  const [portfolioQuery, setPortfolioQuery] = useState<string>('');
  const [portfolioTrackFilter, setPortfolioTrackFilter] = useState<'ALL' | DisciplineTrack>('ALL');
  const [copiedShareCode, setCopiedShareCode] = useState<string | null>(null);
  const [showSamplePreview, setShowSamplePreview] = useState<boolean>(false);
  const [remoteCertResult, setRemoteCertResult] = useState<{
    code: string;
    record: CertificateRecord | null;
    isSampleDemo?: boolean;
    loading: boolean;
  } | null>(null);

  const handleCopySharePost = async (cert: CertificateRecord) => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://apexacademy-app.vercel.app';
    const post = buildEmployerSharePost({
      learnerName: cert.learnerName || learnerName,
      courseTitle: cert.courseTitle,
      track: cert.track,
      capstoneTitle: cert.capstoneTitle,
      rubricScore: cert.rubricScore,
      verificationCode: cert.verificationCode,
      verifyUrl: `${origin}/verify?code=${encodeURIComponent(cert.verificationCode)}`,
    });
    try {
      await navigator.clipboard.writeText(post);
      setCopiedShareCode(cert.verificationCode);
      window.setTimeout(() => {
        setCopiedShareCode((cur) => (cur === cert.verificationCode ? null : cur));
      }, 2200);
    } catch {
      downloadMarkdownFile(`${cert.courseId}-employer-share.md`, post);
    }
  };

  const handleDownloadCaseStudy = (cert: CertificateRecord) => {
    const summary = getCourseSummaryById(cert.courseId);
    const md = buildCapstoneReadmeMarkdown({
      courseTitle: cert.courseTitle,
      track: cert.track,
      capstoneTitle: cert.capstoneTitle,
      capstoneSummary: cert.capstoneSummary,
      deliverables: summary?.capstoneDeliverables,
      outcomes: cert.skillsVerified,
      artifactUrl: cert.artifactUrl,
      rubricScore: cert.rubricScore,
      verificationCode: cert.verificationCode,
    });
    downloadMarkdownFile(`${cert.courseId}-case-study.md`, md);
  };

  // Compute Pathway Diplomas
  const trackProgress = useMemo(() => {
    const tracks = Array.from(new Set(COURSE_CATALOG.map((c) => c.track))) as DisciplineTrack[];
    return tracks.map((track) => {
      const trackCourses = COURSE_CATALOG.filter((c) => c.track === track);
      const earnedCerts = trackCourses
        .map((c) => certificates[c.id])
        .filter((c): c is CertificateRecord => Boolean(c));
      const enrolledCount = trackCourses.filter((c) => Boolean(enrollments[c.id])).length;
      const completed = trackCourses.length > 0 && earnedCerts.length === trackCourses.length;
      const avgScore =
        earnedCerts.length > 0
          ? Math.round(
              earnedCerts.reduce((sum, c) => sum + c.rubricScore, 0) / earnedCerts.length
            )
          : 0;

      const diplomaRecord: CertificateRecord | null = completed
        ? {
            courseId: `diploma-${track}`,
            courseTitle: `${track} Pathway Diploma`,
            track,
            verificationCode: `APEX-DIPLOMA-${track
              .replace(/[^A-Z]/gi, '')
              .slice(0, 6)
              .toUpperCase()}`,
            learnerName: earnedCerts[0]?.learnerName || learnerName,
            capstoneTitle: `${track} Pathway Portfolio`,
            capstoneSummary: `Completed all ${trackCourses.length} project-based courses (${trackCourses
              .map((c) => c.title)
              .join(', ')}) with an average mentor score of ${avgScore}/100.`,
            artifactUrl: earnedCerts[0]?.artifactUrl ?? '',
            rubricScore: avgScore,
            rubricBreakdown: [],
            skillsVerified: Array.from(
              new Set(
                trackCourses.flatMap((c) => COURSE_SKILLS_VERIFIED[c.id] ?? [])
              )
            ).slice(0, 8),
            instructorName: 'Apex Academy',
            instructorRole: 'Apex Academy',
            instructorOrg: 'Apex Academy',
            issuedAt: earnedCerts[earnedCerts.length - 1]?.issuedAt ?? new Date().toISOString(),
          }
        : null;

      return {
        track,
        totalCourses: trackCourses.length,
        enrolledCount,
        earnedCount: earnedCerts.length,
        readinessPct:
          trackCourses.length > 0
            ? Math.round((earnedCerts.length / trackCourses.length) * 100)
            : 0,
        completed,
        diplomaRecord,
      };
    });
  }, [certificates, enrollments, learnerName]);

  const activeCert =
    certificates[selectedCertId] ?? certificateList[0] ?? null;

  const localVerifiedLookupResult = useMemo(() => {
    const q = verifyQuery.trim().toUpperCase();
    if (!q) return null;
    const matchedCourseCert = certificateList.find(
      (c) => c.verificationCode.toUpperCase() === q
    );
    if (matchedCourseCert) {
      return {
        record: matchedCourseCert,
        isDiploma: false,
        isSampleDemo: false,
      };
    }
    const matchedDiploma = trackProgress.find(
      (t) => t.diplomaRecord && t.diplomaRecord.verificationCode.toUpperCase() === q
    );
    if (matchedDiploma?.diplomaRecord) {
      return {
        record: matchedDiploma.diplomaRecord,
        isDiploma: true,
        isSampleDemo: false,
      };
    }
    const sampleMatch = getSampleCertificateByCode(q);
    if (sampleMatch) {
      return {
        record: sampleMatch.record,
        isDiploma: sampleMatch.isDiploma,
        isSampleDemo: true,
      };
    }
    return null;
  }, [verifyQuery, certificateList, trackProgress]);

  useEffect(() => {
    const code = verifyQuery.trim().toUpperCase();
    if (mode !== 'certificates' || !code || localVerifiedLookupResult || !isValidVerificationCode(code)) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setRemoteCertResult({ code, record: null, loading: true });
      try {
        const res = await fetch(`/api/certificates/verify?code=${encodeURIComponent(code)}`);
        if (!res.ok) throw new Error('Verification lookup failed');
        const payload = (await res.json()) as {
          found?: boolean;
          isSampleDemo?: boolean;
          certificate?: CertificateRecord;
        };
        if (cancelled) return;
        setRemoteCertResult({
          code,
          record: payload.found && payload.certificate ? payload.certificate : null,
          isSampleDemo: Boolean(payload.isSampleDemo),
          loading: false,
        });
      } catch {
        if (cancelled) return;
        setRemoteCertResult({ code, record: null, loading: false });
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mode, verifyQuery, localVerifiedLookupResult]);

  const trimmedCodeUpper = verifyQuery.trim().toUpperCase();
  const activeRemoteLookup =
    remoteCertResult && remoteCertResult.code === trimmedCodeUpper ? remoteCertResult : null;

  const verifiedLookupResult = localVerifiedLookupResult
    ? localVerifiedLookupResult
    : activeRemoteLookup?.loading
      ? 'LOADING'
      : activeRemoteLookup?.record
        ? {
            record: activeRemoteLookup.record,
            isDiploma: false,
            isSampleDemo: Boolean(activeRemoteLookup.isSampleDemo),
          }
        : trimmedCodeUpper.length > 0
          ? ('NOT_FOUND' as const)
          : null;

  const enrolledList = Object.values(enrollments)
    .map((enr) => {
      const course = getCourseSummaryById(enr.courseId);
      if (!course) return null;
      const done = course.modulesMeta.filter((m) => enr.modules[m.id]?.completed).length;
      return { course, enrollment: enr, completedCount: done };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const bookmarkedCourses = useMemo(
    () =>
      bookmarkedCourseIds
        .map((id) => getCourseSummaryById(id))
        .filter((c): c is CourseSummary => Boolean(c)),
    [bookmarkedCourseIds]
  );

  const normalizedPortfolioQuery = portfolioQuery.trim().toLowerCase();
  const filteredEnrolledList = useMemo(() => {
    return enrolledList.filter(({ course }) => {
      if (portfolioTrackFilter !== 'ALL' && course.track !== portfolioTrackFilter) {
        return false;
      }
      if (!normalizedPortfolioQuery) return true;
      return (
        course.title.toLowerCase().includes(normalizedPortfolioQuery) ||
        course.capstoneTitle.toLowerCase().includes(normalizedPortfolioQuery) ||
        course.track.toLowerCase().includes(normalizedPortfolioQuery)
      );
    });
  }, [enrolledList, portfolioTrackFilter, normalizedPortfolioQuery]);

  const filteredCertificates = useMemo(() => {
    return certificateList.filter((cert) => {
      if (portfolioTrackFilter !== 'ALL' && cert.track !== portfolioTrackFilter) {
        return false;
      }
      if (!normalizedPortfolioQuery) return true;
      return (
        cert.capstoneTitle.toLowerCase().includes(normalizedPortfolioQuery) ||
        cert.courseTitle.toLowerCase().includes(normalizedPortfolioQuery) ||
        cert.capstoneSummary.toLowerCase().includes(normalizedPortfolioQuery) ||
        cert.verificationCode.toLowerCase().includes(normalizedPortfolioQuery)
      );
    });
  }, [certificateList, portfolioTrackFilter, normalizedPortfolioQuery]);

  if (mode === 'certificates') {
    const selectedDiploma = trackProgress.find(
      (t) => t.track === activeDiplomaTrack
    )?.diplomaRecord;

    return (
      <section className="py-16 bg-[#F8FAFC] text-[#0F172A] min-h-[75vh]">
        <div className="max-w-[1120px] mx-auto px-6 space-y-12">
          {/* Header + Public Verification Lookup */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 no-print">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0056D2]">
                Certificates &amp; Verification
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.1] text-[#0F172A]">
                Verified Certificates
              </h1>
              <p className="mt-2 text-sm text-[#475569] max-w-xl">
                Every certificate has a unique ID anyone can look up free on this
                site, plus a score transcript and PNG/PDF export. A lookup
                confirms the record exists in our system; sample IDs are
                labelled as samples and are not issued certificates.
              </p>
            </div>

            <div className="w-full lg:w-80">
              <label
                htmlFor="verify-lookup"
                className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#0056D2] mb-1.5"
              >
                Verify Credential ID
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="verify-lookup"
                  type="search"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-describedby="verify-lookup-hint"
                  value={verifyQuery}
                  onChange={(e) => setVerifyQuery(e.target.value)}
                  placeholder="Enter ID (e.g. APEX-2026-...)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none focus:border-[#0056D2] transition-colors shadow-xs"
                />
              </div>
              <p id="verify-lookup-hint" className="mt-2 text-[11px] text-[#5B6B82]">
                Results update as you type. Checking a certificate is free — no account or pass needed.
                Questions? Email{' '}
                <a href="mailto:hello.apexacademyofficial@gmail.com" className="font-semibold text-[#0056D2] hover:underline">
                  hello.apexacademyofficial@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Public Verification Lookup Result */}
          {verifyQuery.trim().length > 0 && (
            <div aria-live="polite" className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm no-print">
              {verifiedLookupResult === 'LOADING' ? (
                <div className="space-y-3" role="status" aria-label="Checking certificate lookup">
                  <p className="text-xs font-semibold text-[#475569]">
                    Verifying credential{' '}
                    <span className="font-mono font-bold text-[#0056D2]">
                      {verifyQuery.trim()}
                    </span>{' '}
                    in the certificate lookup...
                  </p>
                  <div className="space-y-2">
                    <div className="skeleton-shimmer h-5 w-64 max-w-full rounded" />
                    <div className="skeleton-shimmer h-3.5 w-48 max-w-full rounded" />
                  </div>
                </div>
              ) : verifiedLookupResult === 'NOT_FOUND' ? (
                <p className="text-sm text-[#475569]">
                  No issued credential matching{' '}
                  <span className="font-mono font-bold text-[#0056D2]">
                    {verifyQuery.trim()}
                  </span>{' '}
                  was found. Complete the final project (Lesson 12)
                  of a course to issue a verifiable credential ID.
                </p>
              ) : (
                verifiedLookupResult && verifiedLookupResult.isSampleDemo ? (
                  <div
                    data-testid="sample-demo-lookup-notice"
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <Award className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#92400E]">
                          Sample Demo Credential (Not Issued)
                        </p>
                        <p className="mt-1 text-base font-extrabold text-[#0F172A]">
                          {verifiedLookupResult.record.courseTitle} —{' '}
                          {verifiedLookupResult.record.capstoneTitle}
                        </p>
                        <p className="mt-1 text-xs text-[#475569] max-w-2xl leading-relaxed">
                          <span className="font-mono font-semibold text-[#0F172A]">
                            {verifiedLookupResult.record.verificationCode}
                          </span>{' '}
                          is a public sample preview ID used to demonstrate Apex Academy&apos;s
                          certificate and score transcript layout. It is not an issued graduate
                          record.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVerifyQuery('')}
                      className="text-xs font-bold text-[#0056D2] hover:underline self-start sm:self-center cursor-pointer"
                    >
                      Clear Lookup
                    </button>
                  </div>
                ) : (
                  verifiedLookupResult && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="w-6 h-6 text-[#0056D2] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">
                            Certificate record found
                          </p>
                          <p className="mt-1 text-base font-extrabold text-[#0F172A]">
                            {verifiedLookupResult.record.learnerName} —{' '}
                            {verifiedLookupResult.record.capstoneTitle}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5B6B82]">
                            {verifiedLookupResult.record.track} · Scoring checklist{' '}
                            <RollingNumber
                              value={verifiedLookupResult.record.rubricScore}
                              duration={0.45}
                              suffix="/100"
                            />{' '}
                            · Issued{' '}
                            {new Date(
                              verifiedLookupResult.record.issuedAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVerifyQuery('')}
                        className="text-xs font-bold text-[#0056D2] hover:underline self-start sm:self-center cursor-pointer"
                      >
                        Clear Lookup
                      </button>
                    </div>
                  )
                )
              )}
            </div>
          )}

          {/* Course Certificates Section */}
          {certificateList.length === 0 ? (
            <div className="space-y-6">
              <div className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
                <Award className="w-10 h-10 text-[#F2A900] mx-auto mb-4" />
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  No certificates yet
                </h2>
                <p className="mt-2 text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
                  Once a learner completes all 12 lessons and scores &ge; 80/100 in the structured self-check against the
                  published final-project rubric, Apex Academy issues a certificate with a unique
                  ID anyone can look up free on this site, a score transcript, and PNG/PDF
                  export.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onBrowseCatalog}
                    className="tactile-press min-h-[44px] px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer"
                  >
                    Browse Courses
                  </button>
                  <button
                    type="button"
                    data-testid="toggle-sample-credential-preview"
                    onClick={() => setShowSamplePreview((prev) => !prev)}
                    className="tactile-press min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-[#0F172A] text-sm font-bold cursor-pointer"
                  >
                    {showSamplePreview ? 'Hide Sample Format' : 'Preview Sample Format'}
                  </button>
                  <button
                    type="button"
                    data-testid="test-sample-lookup-id"
                    onClick={() => setVerifyQuery(SAMPLE_COURSE_CERT.verificationCode)}
                    className="tactile-press min-h-[44px] px-4 py-2.5 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#0056D2] text-xs font-mono font-bold cursor-pointer"
                  >
                    Try Lookup: {SAMPLE_COURSE_CERT.verificationCode}
                  </button>
                </div>
              </div>

              {showSamplePreview && (
                <div className="space-y-3" data-testid="registry-sample-preview">
                  <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#92400E] text-center">
                    Sample Credential Preview (Format Demonstration Only)
                  </p>
                  <CertificateDisplay
                    cert={SAMPLE_COURSE_CERT}
                    page="front"
                    compact={true}
                    promotional={true}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {certificateList.length > 1 && (
                <div className="flex flex-wrap gap-2 no-print">
                  {certificateList.map((cert) => {
                    const isSelected = !activeDiplomaTrack && activeCert?.courseId === cert.courseId;
                    return (
                      <button
                        key={cert.courseId}
                        type="button"
                        onClick={() => {
                          setActiveDiplomaTrack(null);
                          setSelectedCertId(cert.courseId);
                        }}
                        className={`relative tactile-press px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                          isSelected
                            ? 'text-white border-[#0056D2]'
                            : 'bg-white text-[#475569] border-slate-200 hover:text-[#0F172A]'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="cert-selector-pill"
                            transition={SPRING_CRITICALLY_DAMPED}
                            className="absolute inset-0 rounded-[11px] bg-[#0056D2] shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{cert.courseTitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedDiploma ? (
                <CertificateCard
                  cert={selectedDiploma}
                  fallbackLearnerName={learnerName}
                  isDiploma
                />
              ) : (
                activeCert && (
                  <CertificateCard
                    cert={activeCert}
                    fallbackLearnerName={learnerName}
                  />
                )
              )}
            </div>
          )}

          {/* Pathway Diplomas (Authenticated Learners Only) */}
          {isAuthenticated && (
            <div
              data-testid="authenticated-track-diplomas"
              className="pt-8 border-t border-slate-200 no-print"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <GraduationCap className="w-5 h-5 text-[#0056D2]" />
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  Pathway Diplomas
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {trackProgress.map((item) => (
                  <div
                    key={item.track}
                    className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 shadow-xs ${
                      item.completed
                        ? 'bg-[#EFF6FF] border-[#0056D2]/40'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0056D2] tabular-nums">
                        <span>
                          <RollingNumber value={item.earnedCount} duration={0.4} /> /{' '}
                          {item.totalCourses} Courses Certified
                        </span>
                        <RollingNumber value={item.readinessPct} duration={0.45} suffix="%" />
                      </div>
                      <h3 className="mt-1.5 text-sm font-extrabold text-[#0F172A] leading-snug">
                        {item.track}
                      </h3>
                      <div className="mt-2.5 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#0056D2] transition-all duration-300"
                          style={{ width: `${item.readinessPct}%` }}
                        />
                      </div>
                    </div>

                    {item.completed && item.diplomaRecord ? (
                      <button
                        type="button"
                        onClick={() => setActiveDiplomaTrack(item.track)}
                        className="tactile-press px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer self-start"
                      >
                        View Pathway Diploma
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#5B6B82]">
                        Complete all courses in this pathway to unlock its diploma
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // PORTFOLIO VIEW
  return (
    <section className="py-16 bg-[#F8FAFC] text-[#0F172A] min-h-[75vh]">
      <div className="max-w-[1200px] mx-auto px-6 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0056D2]">
              Learner Showcase
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.1] text-[#0F172A]">
              {isAuthenticated ? learnerName : 'Portfolio preview'}
            </h1>
            {isAuthenticated ? (
              <p className="mt-1 text-sm text-[#475569]">
                {learnerHeadline} ·{' '}
                <span className="tabular-nums">
                  <RollingNumber value={certificateList.length} duration={0.45} /> Verified certificates ·{' '}
                  <RollingNumber value={enrolledList.length} duration={0.45} /> Active Courses
                  {bookmarkedCourses.length > 0 ? (
                    <>
                      {' '}
                      · <RollingNumber value={bookmarkedCourses.length} duration={0.4} /> Saved
                    </>
                  ) : null}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-[#475569]">
                Sign in to track active courses, scored final project scoring checklists, and verified credentials.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onBrowseCatalog}
            className="squash-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer self-start sm:self-auto"
          >
            <span>Explore More Courses</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Saved / Bookmarked Courses Quick-Launch Strip */}
        {bookmarkedCourses.length > 0 && (
          <div data-testid="portfolio-bookmarks-section">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  Saved Courses ({bookmarkedCourses.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="text-xs font-bold text-[#0056D2] hover:underline cursor-pointer"
              >
                Browse Catalog →
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarkedCourses.map((course) => {
                const enrolled = Boolean(enrollments[course.id]);
                return (
                  <div
                    key={course.id}
                    className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                          {course.track}
                        </span>
                        {onToggleBookmark && (
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(course.id)}
                            aria-label={`Remove ${course.title} from saved courses`}
                            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#F2A900] cursor-pointer shrink-0"
                          >
                            <Bookmark className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
                          </button>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-extrabold text-[#0F172A] leading-snug">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5B6B82] line-clamp-1">
                        Final project: {course.capstoneTitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <Link
                        href={`/courses/${course.slug}`}
                        className="text-xs font-semibold text-[#475569] hover:text-[#0056D2]"
                      >
                        Syllabus
                      </Link>
                      {enrolled ? (
                        <button
                          type="button"
                          onClick={() => onOpenCourse(course)}
                          className="tactile-press min-h-[44px] px-4 py-1.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
                        >
                          Resume Lab
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onPreviewCourse ? onPreviewCourse(course) : onOpenCourse(course)
                          }
                          className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-1.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Try Lesson 1 Free</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Portfolio Search & Track Specialization Filter */}
        {(enrolledList.length > 0 || certificateList.length > 0) && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={portfolioQuery}
                onChange={(e) => setPortfolioQuery(e.target.value)}
                placeholder="Search workspaces, final projects, or verification ID..."
                aria-label="Filter portfolio workspaces and final projects"
                data-testid="portfolio-search-input"
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#5B6B82] focus:outline-none focus:border-[#0056D2]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPortfolioTrackFilter('ALL')}
                className={`relative min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                  portfolioTrackFilter === 'ALL'
                    ? 'border-[#0056D2] text-white'
                    : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {portfolioTrackFilter === 'ALL' && (
                  <motion.span
                    layoutId="portfolio-track-filter-pill"
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-[7px] bg-[#0056D2]"
                  />
                )}
                <span className="relative z-10">All Pathways</span>
              </button>
              {trackProgress.map((tp) => {
                const isSelected = portfolioTrackFilter === tp.track;
                return (
                  <button
                    key={tp.track}
                    type="button"
                    onClick={() => setPortfolioTrackFilter(tp.track)}
                    className={`relative min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                      isSelected
                        ? 'border-[#0056D2] text-white'
                        : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="portfolio-track-filter-pill"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-[7px] bg-[#0056D2]"
                      />
                    )}
                    <span className="relative z-10">{tp.track}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Enrolled Courses */}
        <div>
          <h2 className="text-xl font-extrabold text-[#0F172A] mb-5">
            Active Step-by-step guidance Workspaces
          </h2>
          {!isAuthenticated ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
              <p className="text-base font-bold text-[#0F172A]">
                Sign in to build your verified final project portfolio
              </p>
              <p className="mt-1.5 text-sm text-[#475569] max-w-lg mx-auto">
                Create a free Apex Academy account with Google, GitHub, or Email to enroll in
                courses, save practice workspace code, and publish verified case studies.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/signin"
                  className="tactile-press px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold"
                >
                  Sign In or Create Account
                </Link>
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="tactile-press px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-bold cursor-pointer"
                >
                  Browse Courses
                </button>
              </div>
            </div>
          ) : enrolledList.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
              <p className="text-base font-bold text-[#0F172A]">
                You haven&apos;t enrolled in a course yet
              </p>
              <p className="mt-1.5 text-sm text-[#475569]">
                Pick any course from our {COURSE_CATALOG.length} flagship project-based courses to start building.
              </p>
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="tactile-press mt-5 px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer"
              >
                Open Course Catalog
              </button>
            </div>
          ) : filteredEnrolledList.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-[#475569]">
              No active workspaces match your search or pathway filter.{' '}
              <button
                type="button"
                onClick={() => {
                  setPortfolioQuery('');
                  setPortfolioTrackFilter('ALL');
                }}
                className="font-bold text-[#0056D2] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredEnrolledList.map(({ course, completedCount }, idx) => {
                const pct = Math.round((completedCount / Math.max(1, course.moduleCount)) * 100);
                return (
                  <motion.div
                    key={course.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.28,
                      delay: prefersReducedMotion ? 0 : Math.min(idx * 0.04, 0.24),
                      ease: AWSMD_EASE,
                    }}
                    className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#5B6B82]">
                        <span>{course.track}</span>
                        <span className="tabular-nums font-bold text-[#0056D2]">
                          <RollingNumber value={completedCount} duration={0.4} />/{course.moduleCount} Lessons
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-extrabold text-[#0F172A]">
                        {course.title}
                      </h3>
                      <div className="mt-3 w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#0056D2] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-[#5B6B82]">
                        Final project: {course.capstoneTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course)}
                        className="squash-cta px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        Resume Lab
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pathway Diploma Readiness (Authenticated Learners Only) */}
        {isAuthenticated && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <GraduationCap className="w-5 h-5 text-[#0056D2]" />
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                Pathway Diploma Readiness
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trackProgress.map((item) => (
                <div
                  key={item.track}
                  className={`rounded-2xl p-5 border space-y-2.5 shadow-xs ${
                    item.completed
                      ? 'bg-[#EFF6FF] border-[#0056D2]/40'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0056D2] tabular-nums">
                    <span>{item.track}</span>
                    <span>
                      {item.earnedCount}/{item.totalCourses}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#0056D2] transition-all duration-300"
                      style={{ width: `${item.readinessPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#5B6B82] tabular-nums">
                    {item.completed
                      ? 'Specialization diploma unlocked'
                      : `${item.enrolledCount} active · ${item.totalCourses - item.earnedCount} final project${
                          item.totalCourses - item.earnedCount === 1 ? '' : 's'
                        } remaining`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verified Final project Case Studies */}
        <div>
          <h2 className="text-xl font-extrabold text-[#0F172A] mb-5">
            Published final-project case studies
          </h2>
          {certificateList.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-sm text-[#475569] shadow-xs">
              Completed final project and rubric scores appear here once you
              pass the final project in any course.
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-[#475569] shadow-xs">
              No final project case studies match your filter.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredCertificates.map((cert, idx) => (
                <motion.div
                  key={cert.verificationCode}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: prefersReducedMotion ? 0 : Math.min(idx * 0.04, 0.24),
                    ease: AWSMD_EASE,
                  }}
                  className="rounded-2xl bg-white border border-slate-200 text-[#0F172A] p-6 flex flex-col justify-between gap-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-[#0056D2]">
                      <span>{cert.track}</span>
                      <span className="tabular-nums">
                        Scoring checklist:{' '}
                        <RollingNumber
                          value={cert.rubricScore}
                          duration={0.45}
                          suffix="/100"
                        />
                      </span>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                      {cert.capstoneTitle}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                      {cert.capstoneSummary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#0056D2]">
                      <CheckCircle2 className="w-4 h-4 text-[#F2A900]" />
                      <span>{cert.verificationCode}</span>
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopySharePost(cert)}
                        data-testid={`copy-share-kit-${cert.courseId}`}
                        className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1 rounded-full bg-[#F8FAFC] border border-slate-200 hover:border-[#0056D2] font-bold text-[#0F172A] cursor-pointer whitespace-nowrap"
                      >
                        {copiedShareCode === cert.verificationCode ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Share Kit Copied</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-[#0056D2]" />
                            <span>Copy Share Kit</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadCaseStudy(cert)}
                        data-testid={`download-case-study-${cert.courseId}`}
                        className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1 rounded-full bg-[#F8FAFC] border border-slate-200 hover:border-[#0056D2] font-bold text-[#0F172A] cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5 text-[#0056D2]" />
                        <span>README (.md)</span>
                      </button>

                      {cert.artifactUrl && isSafeHttpUrl(cert.artifactUrl) && (
                        <a
                          href={cert.artifactUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#0F172A] hover:text-[#0056D2] px-1.5"
                        >
                          <span>View Artifact</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
