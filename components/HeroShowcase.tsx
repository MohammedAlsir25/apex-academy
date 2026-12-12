'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Code2, Play, ShieldCheck, Star } from 'lucide-react';
import { HERO_ASSETS } from '@/lib/course-assets';
import { BECAUSE_RATIONALES } from '@/lib/marketing-principles';
import {
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
  SPRING_EXAGGERATION,
  SPRING_SNAPPY,
  useActiveCohortWindow,
} from './FluidPrimitives';

interface HeroShowcaseProps {
  onExploreCatalog: () => void;
  onLaunchDemoCourse: () => void;
}

export function HeroShowcase({
  onExploreCatalog,
  onLaunchDemoCourse,
}: HeroShowcaseProps) {
  const cohortWindow = useActiveCohortWindow();

  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] bg-architectural-grid pt-14 pb-0 md:pt-20 border-b border-slate-200">
      {/* Subtle Academic Blue daylight halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(0,86,210,0.09),transparent_68%)]"
      />

      <div className="relative max-w-[1200px] mx-auto px-6 text-center">
        {/* Clean unboxed editorial kicker (Zero-Pill discipline) */}
        <p className="text-xs font-semibold tracking-[0.04em] text-[#0056D2] mb-5">
          Ship a Job-Ready Capstone Portfolio Fast · Zero Setup · 30-Day Ship Guarantee
        </p>

        {/* Main Display Headline */}
        <h1 className="max-w-3xl mx-auto text-4xl sm:text-5xl md:text-[64px] font-extrabold tracking-[-0.03em] leading-[1.04] text-[#0F172A] text-balance">
          Ship a job-ready capstone
          <br />
          <span className="font-serif italic font-semibold text-[#0056D2]">
            portfolio in weeks.
          </span>
        </h1>

        {/* Subheading */}
        <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed">
          Skip passive videos and setup delays. Build piece-by-piece in live browser
          sandboxes, audit your work with ready-made case study templates, and graduate
          with employer-verifiable capstones backed by a 30-day guarantee.
        </p>

        {/* Von Restorff Focal Anchor: One Standout Primary CTA + Quiet Secondary Link */}
        <div className="mt-8 flex flex-col items-center justify-center gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/courses"
              data-testid="hero-try-lesson-free"
              className="squash-cta inline-flex items-center justify-center gap-2.5 min-h-[48px] px-8 py-3.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white font-bold text-base shadow-[0_14px_34px_rgba(0,86,210,0.28)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
            >
              <Play className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
              <span>Try Lesson 1 Free</span>
            </Link>

            <button
              type="button"
              onClick={onExploreCatalog}
              className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-full text-[#334155] hover:text-[#0056D2] hover:bg-white/80 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2] transition-colors"
            >
              <span>Browse 14 Courses</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 text-sm text-slate-600">
            <div className="flex items-center gap-0.5 text-[#F2A900]" aria-label="4.9 out of 5 stars">
              <Star className="w-4 h-4 fill-[#F2A900]" />
              <Star className="w-4 h-4 fill-[#F2A900]" />
              <Star className="w-4 h-4 fill-[#F2A900]" />
              <Star className="w-4 h-4 fill-[#F2A900]" />
              <Star className="w-4 h-4 fill-[#F2A900]" />
            </div>
            <RollingNumber
              value={4.9}
              fromValue={4.2}
              decimals={1}
              animateOnMount={true}
              duration={0.65}
              className="font-bold text-[#0F172A]"
            />
            <span className="text-slate-600">
              from{' '}
              <RollingNumber
                value={17300}
                fromValue={16800}
                suffix="+"
                animateOnMount={true}
                duration={0.75}
                className="font-semibold text-[#0F172A]"
              />{' '}
              capstone reviews · <span className="line-through text-slate-400 tabular-nums">$1,253</span> standalone value · $0 to start
            </span>
          </div>
          <p
            data-testid="hero-because-rationale"
            className="text-xs text-slate-500 max-w-xl mx-auto"
          >
            {BECAUSE_RATIONALES.heroFreeStart}
          </p>
        </div>

        {/* Overlapping 3-Card Editorial Visual Stage with Responsive Crisp Lifts */}
        <div className="relative mt-14 md:mt-16 max-w-[1040px] mx-auto h-[340px] sm:h-[400px] md:h-[420px] flex items-end justify-center">
          {/* Left Angled Editorial Card */}
          <motion.div
            whileHover={{ y: -8, rotate: -4.5 }}
            transition={SPRING_CRITICALLY_DAMPED}
            className="hidden md:block relative w-[290px] h-[330px] -mr-10 mb-0 rounded-t-3xl overflow-hidden border border-slate-200 bg-white -rotate-6 origin-bottom-right shadow-[0_24px_54px_rgba(15,23,42,0.14)]"
          >
            <Image
              src={HERO_ASSETS.studentLeft}
              alt="Software engineers reviewing distributed system architecture"
              fill
              sizes="290px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
          </motion.div>

          {/* Floating Left Milestone Notification Card */}
          <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            transition={SPRING_SNAPPY}
            className="hidden sm:flex items-center gap-3 absolute left-2 md:left-14 top-12 md:top-10 z-20 bg-white/95 backdrop-blur-md text-[#0F172A] px-4 py-3 rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.12)] border border-slate-200 max-w-[255px] text-left"
          >
            <span className="w-9 h-9 rounded-xl bg-[#0056D2] text-white flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Milestone 04 passed</p>
              <p className="text-[11px] text-slate-600 truncate">
                Python &amp; SQL tests · 3/3 verified
              </p>
            </div>
          </motion.div>

          {/* Center Interactive Capstone Workspace Frame */}
          <div className="relative z-10 w-full max-w-[390px] h-[340px] sm:h-[385px] rounded-t-[36px] bg-white text-[#0F172A] shadow-[0_-12px_48px_rgba(15,23,42,0.12)] border-t-4 border-x-4 border-[#0F172A] p-5 sm:p-6 text-left flex flex-col justify-between">
            <div>
              {/* Notch & Header */}
              <div className="w-20 h-4 bg-[#0F172A] rounded-full mx-auto mb-4" />
              <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                <span className="tabular-nums">{cohortWindow.cohortLabel}</span>
                <span className="tabular-nums font-semibold text-[#0056D2]">
                  <RollingNumber value={67} fromValue={42} suffix="% Complete" animateOnMount={true} duration={0.7} />
                </span>
              </div>
              <h2 className="mt-1 text-lg font-extrabold tracking-[-0.015em] text-[#0F172A]">
                Expense &amp; Telemetry CLI
              </h2>

              {/* Primary Academic Blue Progress Card */}
              <div className="mt-3.5 rounded-2xl bg-gradient-to-br from-[#0056D2] to-[#00205B] text-white p-4 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[11px] tracking-[0.01em] text-white/80">Capstone Readiness</p>
                  <p className="text-2xl font-extrabold tabular-nums mt-0.5 tracking-tight">
                    <RollingNumber value={8} fromValue={5} animateOnMount={true} duration={0.65} /> / 12{' '}
                    <span className="text-sm font-medium text-[#FFE264]">Lessons</span>
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full border-4 border-[#F2A900] flex items-center justify-center text-xs font-bold tabular-nums">
                  <RollingNumber value={67} fromValue={42} suffix="%" animateOnMount={true} duration={0.7} />
                </div>
              </div>

              {/* Milestone Rows */}
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-200">
                  <span className="font-semibold text-[#0F172A] truncate pr-2">
                    07. Strings &amp; Log Parsing
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-200">
                  <span className="font-semibold text-[#0F172A] truncate pr-2">
                    08. Dictionaries &amp; Totals
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="font-semibold text-[#0F172A] truncate pr-2">
                    09. Error-Rate Functions
                  </span>
                  <button
                    type="button"
                    onClick={onLaunchDemoCourse}
                    className="tactile-press min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#0F172A] font-bold shrink-0 cursor-pointer"
                  >
                    Open Lab
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Angled Editorial Card */}
          <motion.div
            whileHover={{ y: -8, rotate: 4.5 }}
            transition={SPRING_CRITICALLY_DAMPED}
            className="hidden md:block relative w-[290px] h-[330px] -ml-10 mb-0 rounded-t-3xl overflow-hidden border border-slate-200 bg-white rotate-6 origin-bottom-left shadow-[0_24px_54px_rgba(15,23,42,0.14)]"
          >
            <Image
              src={HERO_ASSETS.studentRight}
              alt="Product designer building tokenized UI grid specifications"
              fill
              sizes="290px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
          </motion.div>

          {/* Floating Sun Highlight Seal */}
          <motion.div
            whileHover={{ scale: 1.09, rotate: 6 }}
            whileTap={{ scale: 0.94, rotate: 14 }}
            transition={SPRING_EXAGGERATION}
            className="hidden sm:flex flex-col items-center justify-center absolute right-4 md:right-44 top-8 md:top-6 z-20 w-24 h-24 rounded-full bg-[#F2A900] text-[#0F172A] shadow-[0_12px_32px_rgba(242,169,0,0.35)] rotate-12 font-extrabold leading-tight border-2 border-white cursor-default"
          >
            <span className="text-sm">Capstone</span>
            <span className="text-sm">Verified!</span>
          </motion.div>

          {/* Floating Right Certificate Card */}
          <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            transition={SPRING_SNAPPY}
            className="hidden sm:flex items-center gap-3 absolute right-2 md:right-10 bottom-20 z-20 bg-white/95 backdrop-blur-md text-[#0F172A] px-4 py-3 rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.12)] border border-slate-200 max-w-[260px] text-left"
          >
            <span className="w-9 h-9 rounded-xl bg-[#00205B] text-[#F2A900] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Portfolio published</p>
              <p className="text-[11px] text-slate-600 truncate">
                Rubric score 96/100 · Credentialed
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
