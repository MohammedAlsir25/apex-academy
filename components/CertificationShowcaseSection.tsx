'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  GraduationCap,
  Play,
  ShieldCheck,
} from 'lucide-react';
import type { CertificateRecord } from '@/lib/storage';
import {
  CertificateDisplay,
  type CertificateSheetPage,
} from './CertificateDisplay';
import { SPRING_CRITICALLY_DAMPED } from './FluidPrimitives';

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
  const prefersReducedMotion = useReducedMotion();
  const [activeTabId, setActiveTabId] = useState<PreviewTabKey>('course');
  const activeSpec =
    PREVIEW_TABS.find((t) => t.id === activeTabId) ?? PREVIEW_TABS[0];

  return (
    <section
      id="certifications"
      className="py-20 bg-gradient-to-b from-[#00153D] to-[#00205B] border-t border-white/10"
    >
      <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Coursera Plus-Inspired Value Proposition & Conversion CTAs */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#F2A900]">
              Apex Pro &amp; Verified Credentials
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-white text-balance">
              Turn every completed capstone into employer-verified proof.
            </h2>
            <p className="mt-4 text-base text-white/80 leading-relaxed">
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
                  className="flex items-start gap-3.5 rounded-xl bg-[#00153D]/80 border border-white/12 p-4"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#00205B] border border-[#F2A900]/30 flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5 text-[#F2A900]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{pillar.title}</h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/75 leading-relaxed">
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
                className="tactile-press inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-sm font-extrabold shadow-[0_10px_28px_rgba(242,169,0,0.28)]"
              >
                <span>Unlock Unlimited Certificates</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={onPreviewSampleCourse}
                className="tactile-press inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-bold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#FFE264]" />
                <span>Try Lesson 1 Free</span>
              </button>
            </div>

            <p className="text-xs text-white/70 tabular-nums">
              Apex Pro from $27/mo · Save 33% on Annual ($219/yr) · Single Certificate Pass $29
            </p>
          </div>
        </div>

        {/* Right Column: Live Unified Apple-Inspired Certificate & Transcript Showcase */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div
              role="tablist"
              aria-label="Preview credential format"
              className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#00153D] border border-white/15"
            >
              {PREVIEW_TABS.map((tab) => {
                const active = activeTabId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`tactile-press relative px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      active ? 'text-[#00205B]' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="home-cert-preview-mode"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-lg bg-[#F2A900]"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFE264]">
              2-Page Landscape Preview
            </span>
          </div>

          <div className="relative pb-3.5 pr-3.5">
            {/* Coursera-inspired stacked credential depth layers */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3.5 left-3.5 right-0 bottom-0 rounded-2xl bg-[#EEF2F7]/85 border border-[#00205B]/15 shadow-lg"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 left-1.5 right-1.5 bottom-1.5 rounded-2xl bg-white/95 border border-[#00205B]/15 shadow-md"
            />

            <div className="relative z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSpec.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={SPRING_CRITICALLY_DAMPED}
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 px-1">
            <p className="text-xs text-white/70">
              High-resolution PNG, 2-Page Landscape PDF &amp; LinkedIn sharing included
            </p>
            <button
              type="button"
              onClick={onOpenCertificatesView}
              className="tactile-press inline-flex items-center gap-1.5 text-xs font-bold text-[#FFE264] hover:text-white shrink-0 cursor-pointer"
            >
              <span>Open Verification Registry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
