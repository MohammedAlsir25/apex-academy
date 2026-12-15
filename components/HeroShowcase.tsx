'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Code2, Play, ShieldCheck } from 'lucide-react';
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
    <section className="relative overflow-x-clip [color-scheme:light] bg-[#F8FAFC] dark:bg-[#F8FAFC] md:bg-architectural-grid text-[#0F172A] dark:text-[#0F172A] pt-8 pb-0 sm:pt-12 md:pt-16 border-b border-slate-200">
      <div className="relative apex-container text-center">
        {/* Clean unboxed editorial kicker (Zero-Pill discipline) */}
        <p className="text-xs font-semibold tracking-[0.03em] text-[#0041A3] dark:text-[#0041A3] sm:text-[#0056D2] mb-4 sm:mb-5 leading-relaxed">
          14 project-based courses · Nothing to install · 30-day final-project coaching promise (conditions apply)
        </p>

        {/* Main Display Headline */}
        <h1 className="max-w-3xl mx-auto text-[30px] sm:text-5xl md:text-[64px] font-extrabold tracking-[-0.02em] md:tracking-[-0.03em] leading-[1.14] md:leading-[1.04] text-[#0F172A] dark:text-[#0F172A] sm:text-balance">
          Build a real project,{' '}
          <span className="block sm:inline mt-1 sm:mt-0 font-sans sm:font-serif not-italic sm:italic font-extrabold sm:font-semibold text-[#0041A3] dark:text-[#0041A3] sm:text-[#0056D2] sm:dark:text-[#0056D2]">
            lesson by lesson.
          </span>
        </h1>

        {/* Subheading */}
        <p className="mt-5 sm:mt-6 max-w-2xl mx-auto text-base sm:text-lg text-[#1E293B] dark:text-[#1E293B] sm:text-[#334155] leading-relaxed">
          For beginners and career-switchers, our 14 courses help you build a finished
          project piece by piece in your browser — no videos to sit through, nothing to
          install — with Lesson 1 free and no sign-up, Lessons 2–3 free with a free
          account, and Lessons 4–12 plus a verified certificate paid. Apex Plus starts
          with a 7-day free trial (free account, no card upfront; it expires with no
          charge), then one Founding Cohort payment of 109 AED ($29) for 31 days if you choose to pay —
          nothing auto-renews.
        </p>

        {/* Von Restorff Focal Anchor: One Standout Primary CTA + Quiet Secondary Link */}
        <div className="mt-7 sm:mt-8 flex flex-col items-center justify-center gap-4">
          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onLaunchDemoCourse}
              data-testid="hero-try-lesson-free"
              className="squash-cta inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 sm:px-8 py-3.5 rounded-full bg-[#0056D2] dark:bg-[#0056D2] hover:bg-[#0041A3] text-white dark:text-white font-bold text-base shadow-[0_14px_34px_rgba(0,86,210,0.28)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
            >
              <Play className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
              <span>Try Lesson 1 free — no sign-up</span>
            </button>

            <button
              type="button"
              onClick={onExploreCatalog}
              className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-full bg-white dark:bg-white sm:bg-transparent border border-slate-300 sm:border-transparent text-[#0F172A] dark:text-[#0F172A] sm:text-[#1E293B] hover:text-[#0056D2] hover:bg-white/90 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2] transition-colors"
            >
              <span>Browse 14 Courses</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-[#1E293B] dark:text-[#1E293B] sm:text-[#334155] leading-relaxed">
            Lesson 1 free, no sign-up · Lessons 2–3 free with an account · <strong className="font-semibold text-[#0F172A] dark:text-[#0F172A]">Lessons 4–12 paid</strong>
          </p>
          <p
            data-testid="hero-because-rationale"
            className="text-xs text-[#334155] dark:text-[#334155] sm:text-[#475569] max-w-xl mx-auto leading-relaxed"
          >
            {BECAUSE_RATIONALES.heroFreeStart}
          </p>
        </div>

        {/* Overlapping 3-Card Editorial Visual Stage with Responsive Crisp Lifts */}
        <div className="relative mt-8 sm:mt-10 md:mt-12 max-w-[1040px] mx-auto min-h-[340px] sm:h-[400px] md:h-[420px] flex items-end justify-center">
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
              priority
              sizes="(max-width: 767px) 1px, 290px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
          </motion.div>

          {/* Floating Left Lesson Notification Card */}
          <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            transition={SPRING_SNAPPY}
            className="hidden sm:flex items-center gap-3 absolute left-2 md:left-14 top-12 md:top-10 z-20 bg-white/95 backdrop-blur-md text-[#0F172A] px-4 py-3 rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.12)] border border-slate-200 max-w-[255px] text-left"
          >
            <span className="w-9 h-9 rounded-xl bg-[#0056D2] text-white flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Lesson 4 passed</p>
              <p className="text-[11px] text-[#475569] truncate">
                Python &amp; SQL tests · 3/3 verified
              </p>
            </div>
          </motion.div>

          {/* Center Interactive Final project Workspace Frame */}
          <div className="relative z-10 w-full max-w-[390px] min-h-[340px] sm:h-[385px] rounded-t-[32px] sm:rounded-t-[36px] bg-white dark:bg-white text-[#0F172A] dark:text-[#0F172A] shadow-[0_-12px_48px_rgba(15,23,42,0.12)] border-t-4 border-x-4 border-[#0F172A] p-4 sm:p-6 text-left flex flex-col justify-between">
            <div>
              {/* Notch & Header */}
              <div className="w-20 h-4 bg-[#0F172A] rounded-full mx-auto mb-3.5 sm:mb-4" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#334155] dark:text-[#334155] sm:text-[#475569] font-medium">
                <span className="tabular-nums">{cohortWindow.cohortLabel}</span>
                <span className="tabular-nums font-semibold text-[#0056D2] shrink-0">
                  <RollingNumber value={67} fromValue={42} suffix="% Complete" animateOnMount={true} duration={0.7} />
                </span>
              </div>
              <h2 className="mt-1 text-base sm:text-lg font-extrabold tracking-[-0.015em] text-[#0F172A] dark:text-[#0F172A]">
                Expense &amp; Telemetry CLI
              </h2>

              {/* Primary Academic Blue Progress Card */}
              <div className="mt-3 sm:mt-3.5 rounded-2xl bg-[#003087] dark:bg-[#003087] md:bg-gradient-to-br md:from-[#0056D2] md:to-[#00205B] text-white dark:text-white p-3.5 sm:p-4 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[11px] tracking-[0.01em] text-white/90">Final-project progress</p>
                  <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5 tracking-tight">
                    <RollingNumber value={8} fromValue={5} animateOnMount={true} duration={0.65} /> / 12{' '}
                    <span className="text-sm font-medium text-[#FFE264]">Lessons</span>
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full border-4 border-[#F2A900] flex items-center justify-center text-xs font-bold tabular-nums shrink-0">
                  <RollingNumber value={67} fromValue={42} suffix="%" animateOnMount={true} duration={0.7} />
                </div>
              </div>

              {/* Lesson Rows */}
              <div className="mt-3.5 sm:mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-200">
                  <span className="font-semibold text-[#0F172A] dark:text-[#0F172A] truncate">
                    07. Strings &amp; Log Parsing
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-200">
                  <span className="font-semibold text-[#0F172A] dark:text-[#0F172A] truncate">
                    08. Dictionaries &amp; Totals
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 pb-1">
                  <span className="font-semibold text-[#0F172A] dark:text-[#0F172A] truncate">
                    09. Error-Rate Functions
                  </span>
                  <button
                    type="button"
                    onClick={onLaunchDemoCourse}
                    className="tactile-press min-h-[44px] px-3.5 py-1.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#0F172A] font-bold shrink-0 cursor-pointer"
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
              priority
              sizes="(max-width: 767px) 1px, 290px"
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
            <span className="text-sm">Final project</span>
            <span className="text-sm">passed!</span>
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
              <p className="text-xs font-bold truncate">Sample Certificate Preview</p>
              <p className="text-[11px] text-[#475569] truncate">
                Pass mark: 80/100 or more · checkable ID
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
