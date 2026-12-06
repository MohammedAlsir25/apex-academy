'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Play,
  ShieldCheck,
} from 'lucide-react';
import type { CertificateRecord } from '@/lib/storage';
import {
  CertificateDisplay,
  type CertificateSheetPage,
} from './CertificateDisplay';
import {
  ScrollReveal,
  SPRING_CRITICALLY_DAMPED,
  useSafeReducedMotion,
} from './FluidPrimitives';

interface CertificationShowcaseSectionProps {
  onPreviewSampleCourse: () => void;
  onOpenCertificatesView: () => void;
}

type PreviewTabKey = 'course' | 'transcript' | 'diploma';

const SAMPLE_COURSE_CERT: CertificateRecord = {
  courseId: 'python-programming-mastery',
  courseTitle: 'Python Programming Mastery',
  track: 'Engineering, AI & Automation',
  verificationCode: 'APEX-2026-PYTH-4892',
  learnerName: '',
  capstoneTitle: 'Production Expense Tracker CLI & Automated Test Suite',
  capstoneSummary:
    'Built a modular financial ledger CLI with schema validation, CSV reporting, and full pytest edge-case coverage.',
  artifactUrl: '',
  rubricScore: 96,
  rubricBreakdown: [
    {
      criterion: 'Modular CLI Architecture & Type Safety',
      earned: 34,
      max: 35,
      passed: true,
    },
    {
      criterion: 'Automated Edge-Case & Unit Test Suite',
      earned: 33,
      max: 35,
      passed: true,
    },
    {
      criterion: 'Data Validation & Error Boundary Handling',
      earned: 29,
      max: 30,
      passed: true,
    },
  ],
  skillsVerified: ['Python 3', 'Automated Testing', 'CLI Architecture', 'Data Validation'],
  instructorName: 'Apex Academic Board',
  instructorRole: 'Curriculum Review Council',
  instructorOrg: 'Apex Academy',
  issuedAt: '2026-11-30T00:00:00.000Z',
};

const SAMPLE_DIPLOMA_CERT: CertificateRecord = {
  courseId: 'diploma-Engineering, AI & Automation',
  courseTitle: 'Engineering, AI & Automation Specialization',
  track: 'Engineering, AI & Automation',
  verificationCode: 'APEX-DIPLOMA-ENGIN',
  learnerName: '',
  capstoneTitle: 'Full-Stack AI Systems, ML Pipelines & AppSec Portfolio',
  capstoneSummary:
    'Completed all 6 capstone courses across the Engineering, AI & Automation track with an average rubric score of 95/100.',
  artifactUrl: '',
  rubricScore: 95,
  rubricBreakdown: [],
  skillsVerified: ['Python', 'Prompt Systems', 'Machine Learning', 'Full-Stack TS'],
  instructorName: 'Apex Academic Board',
  instructorRole: 'Curriculum Review Council',
  instructorOrg: 'Apex Academy',
  issuedAt: '2026-11-30T00:00:00.000Z',
};

const PREVIEW_TABS: Array<{
  id: PreviewTabKey;
  label: string;
  cert: CertificateRecord;
  page: CertificateSheetPage;
  isDiploma: boolean;
}> = [
  {
    id: 'course',
    label: 'Course Certificate',
    cert: SAMPLE_COURSE_CERT,
    page: 'front',
    isDiploma: false,
  },
  {
    id: 'transcript',
    label: 'Rubric Transcript',
    cert: SAMPLE_COURSE_CERT,
    page: 'transcript',
    isDiploma: false,
  },
  {
    id: 'diploma',
    label: 'Track Diploma',
    cert: SAMPLE_DIPLOMA_CERT,
    page: 'front',
    isDiploma: true,
  },
];

const PROOF_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Cryptographic Employer Verification',
    description:
      'Every issued certificate carries an official Apex Academic Board seal and cryptographic registry ID hiring teams verify publicly in seconds.',
  },
  {
    icon: Award,
    title: 'Attached Page 2 Rubric & Syllabus Transcript',
    description:
      'Documents rubric breakdown scores and inspected capstone deliverables—proving real technical capability.',
  },
  {
    icon: GraduationCap,
    title: 'Single Course & Track Specialization Diplomas',
    description:
      'Collect unlimited verified course certificates across all 14 tracks plus full Multi-Course Specialization Diplomas.',
  },
];

export function CertificationShowcaseSection({
  onPreviewSampleCourse,
  onOpenCertificatesView,
}: CertificationShowcaseSectionProps) {
  const shouldReduceMotion = useSafeReducedMotion();

  const [{ index: activeIndex, direction }, setSlideState] = useState<{
    index: number;
    direction: number;
  }>({ index: 0, direction: 1 });

  const activeSpec = PREVIEW_TABS[activeIndex] ?? PREVIEW_TABS[0];
  const activeTabId = activeSpec.id;

  const goToIndex = (targetIndex: number, explicitDirection?: number) => {
    const total = PREVIEW_TABS.length;
    const wrapped = ((targetIndex % total) + total) % total;
    const dir = explicitDirection ?? (targetIndex >= activeIndex ? 1 : -1);
    setSlideState({ index: wrapped, direction: dir });
  };

  return (
    <section
      id="certifications"
      className="py-20 bg-gradient-to-b from-white to-[#F8FAFC] border-t border-slate-200 overflow-x-clip"
    >
      <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Coursera Plus-Inspired Value Proposition & Conversion CTAs */}
        <ScrollReveal className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
              Apex Pro &amp; Verified Credentials
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
              Turn every completed capstone into employer-verified proof.
            </h2>
            <p className="mt-4 text-base text-[#475569] leading-relaxed">
              Try Lesson 1 free on any course. Upgrade to Apex Pro to unlock all 14 tracks,
              graded capstone rubrics, and unlimited verified credentials with attached
              score transcripts.
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {PROOF_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3.5 rounded-xl bg-white border border-slate-200 p-4 shadow-xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#0056D2]/15 flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5 text-[#0056D2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">{pillar.title}</h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/pricing"
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-extrabold shadow-[0_10px_28px_rgba(0,86,210,0.24)]"
              >
                <span>Unlock Unlimited Certificates</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={onPreviewSampleCourse}
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] text-sm font-bold cursor-pointer shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#0056D2]" />
                <span>Try Lesson 1 Free</span>
              </button>
            </div>

            <p className="text-xs text-[#64748B] tabular-nums">
              Apex Pro from $27/mo · Save 33% on Annual ($219/yr) · Single Certificate Pass $29
            </p>
          </div>
        </ScrollReveal>

        {/* Right Column: Live Swipeable Apple-Inspired Certificate & Transcript Stack */}
        <ScrollReveal delay={0.1} className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div
              role="tablist"
              aria-label="Preview credential format"
              className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#F1F5F9] border border-slate-200"
            >
              {PREVIEW_TABS.map((tab, idx) => {
                const active = activeTabId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      if (idx !== activeIndex) {
                        goToIndex(idx, idx > activeIndex ? 1 : -1);
                      }
                    }}
                    className={`tactile-press relative min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="home-cert-preview-mode"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-lg bg-[#0056D2]"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#0056D2]">
              Swipe Deck · {activeIndex + 1} / {PREVIEW_TABS.length}
            </span>
          </div>

          <div
            className="select-none"
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Swipeable credential preview deck"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                goToIndex(activeIndex + 1, 1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goToIndex(activeIndex - 1, -1);
              }
            }}
          >
            <div className="relative pb-3.5 pr-3.5">
              {/* Coursera-inspired stacked credential depth layers */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-3.5 right-0 bottom-0 rounded-2xl bg-slate-200/80 border border-slate-300/70 shadow-sm"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 left-1.5 right-1.5 bottom-1.5 rounded-2xl bg-white border border-slate-200 shadow-sm"
              />

              <div className="relative z-10">
                <AnimatePresence initial={false} mode="wait" custom={direction}>
                  <motion.div
                    key={activeSpec.id}
                    custom={direction}
                    variants={{
                      enter: (dir: number) =>
                        shouldReduceMotion
                          ? { opacity: 1, x: 0, rotate: 0 }
                          : {
                              opacity: 0,
                              x: dir >= 0 ? 52 : -52,
                              rotate: dir >= 0 ? 1 : -1,
                            },
                      center: { opacity: 1, x: 0, rotate: 0 },
                      exit: (dir: number) =>
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              x: dir >= 0 ? -72 : 72,
                              rotate: dir >= 0 ? -1.4 : 1.4,
                            },
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    drag={shouldReduceMotion ? false : 'x'}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.28}
                    dragMomentum={false}
                    whileDrag={{ scale: 0.988, cursor: 'grabbing' }}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -45 || info.velocity.x < -300) {
                        goToIndex(activeIndex + 1, 1);
                      } else if (info.offset.x > 45 || info.velocity.x > 300) {
                        goToIndex(activeIndex - 1, -1);
                      }
                    }}
                    style={{ touchAction: 'pan-y' }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <CertificateDisplay
                      cert={activeSpec.cert}
                      isDiploma={activeSpec.isDiploma}
                      page={activeSpec.page}
                      compact={true}
                      promotional={true}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Subtle Swipe Controls & Slide Indicator */}
            <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
              <p className="text-[11px] font-medium text-[#64748B]">
                Swipe or drag card to switch credentials
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToIndex(activeIndex - 1, -1)}
                  aria-label="Previous certificate"
                  className="tactile-press w-11 h-11 rounded-xl bg-white border border-slate-200 hover:border-[#0056D2] text-[#475569] hover:text-[#0056D2] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center" role="group" aria-label="Certificate slides">
                  {PREVIEW_TABS.map((tab, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          if (idx !== activeIndex) {
                            goToIndex(idx, idx > activeIndex ? 1 : -1);
                          }
                        }}
                        aria-label={`Show ${tab.label}`}
                        aria-current={isCurrent ? 'true' : undefined}
                        className="min-w-[28px] min-h-[40px] flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className={`h-1.5 rounded-full transition-all ${
                            isCurrent
                              ? 'w-5 bg-[#0056D2]'
                              : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => goToIndex(activeIndex + 1, 1)}
                  aria-label="Next certificate"
                  className="tactile-press w-11 h-11 rounded-xl bg-white border border-slate-200 hover:border-[#0056D2] text-[#475569] hover:text-[#0056D2] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 px-1">
            <p className="text-xs text-[#64748B]">
              High-resolution PNG, 2-Page Landscape PDF &amp; LinkedIn sharing included
            </p>
            <button
              type="button"
              onClick={onOpenCertificatesView}
              className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs font-bold text-[#0056D2] hover:text-[#0041A3] shrink-0 cursor-pointer"
            >
              <span>Open Verification Registry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
