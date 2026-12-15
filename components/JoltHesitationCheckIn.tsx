'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Play, ShieldCheck } from 'lucide-react';
import {
  JOLT_HESITATIONS,
  useJoltHesitation,
} from '@/lib/jolt-conversion';
import { AWSMD_EASE, useSafeReducedMotion } from './FluidPrimitives';

interface JoltHesitationCheckInProps {
  variant?: 'panel' | 'compact';
  coursePreviewHref?: string;
  onStartTrial?: () => void;
  onPreviewFree?: () => void;
  trialLoading?: boolean;
  alreadyClaimedTrial?: boolean;
}

export function JoltHesitationCheckIn({
  variant = 'panel',
  coursePreviewHref = '/courses',
  onStartTrial,
  onPreviewFree,
  trialLoading = false,
  alreadyClaimedTrial = false,
}: JoltHesitationCheckInProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const [hesitationId, setHesitationId] = useJoltHesitation();

  const activeSpec = useMemo(
    () =>
      JOLT_HESITATIONS.find((item) => item.id === hesitationId) ??
      JOLT_HESITATIONS[0],
    [hesitationId]
  );

  if (variant === 'compact') {
    return (
      <div
        data-testid="jolt-hesitation-compact"
        className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0056D2] shrink-0" />
            <span>Still unsure before continuing? Pick what is holding you back:</span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Common hesitations before starting"
          className="flex flex-wrap gap-1.5"
        >
          {JOLT_HESITATIONS.map((item) => {
            const active = item.id === activeSpec.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHesitationId(item.id)}
                data-testid={`jolt-hesitation-tab-${item.id}`}
                className={`tactile-press min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0056D2] text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-[#334155] hover:border-[#0056D2]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSpec.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.14, ease: AWSMD_EASE }}
            data-testid="jolt-hesitation-safety-net"
            className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2"
          >
            <p className="text-xs font-extrabold text-[#0056D2]">
              {activeSpec.safetyHeadline}
            </p>
            <ul className="space-y-1.5 text-xs text-[#334155]">
              {activeSpec.protections.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      data-testid="jolt-hesitation-panel"
      className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0056D2]">
          No-Pressure Check-In · Take Risk Off the Table
        </p>
        <h3 className="mt-1.5 text-xl font-extrabold text-[#0F172A] text-balance">
          What is making you hesitate before starting?
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
          Select the honest concern closest to your situation to see the exact safety net built
          into Apex Plus.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Select your hesitation"
        className="grid sm:grid-cols-2 gap-2.5"
      >
        {JOLT_HESITATIONS.map((item) => {
          const active = item.id === activeSpec.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setHesitationId(item.id)}
              data-testid={`jolt-hesitation-tab-${item.id}`}
              className={`tactile-press text-left min-h-[44px] rounded-xl border p-3.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EFF6FF] border-[#0056D2] text-[#0F172A]'
                  : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300 text-[#334155]'
              }`}
            >
              <p className="text-xs font-extrabold leading-snug">{item.question}</p>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeSpec.id}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: AWSMD_EASE }}
          data-testid="jolt-hesitation-safety-net"
          className="rounded-xl bg-[#F8FAFC] border border-[#0056D2]/30 p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#0056D2]">
              <ShieldCheck className="w-4 h-4 text-[#F2A900]" />
              <span>Your Safety Net</span>
            </span>
            <span className="text-[11px] font-medium text-[#5B6B82]">
              {activeSpec.rootFear}
            </span>
          </div>

          <h4 className="text-base font-extrabold text-[#0F172A]">
            {activeSpec.safetyHeadline}
          </h4>

          <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
            {activeSpec.protections.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {activeSpec.recommendedActionMode === 'trial' &&
            onStartTrial &&
            !alreadyClaimedTrial ? (
              <button
                type="button"
                disabled={trialLoading}
                onClick={onStartTrial}
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 bg-white hover:border-[#0056D2] hover:text-[#0056D2] text-[#475569] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <span>
                  {trialLoading ? 'Activating Trial...' : activeSpec.recommendedActionLabel}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : activeSpec.recommendedActionMode === 'preview' && onPreviewFree ? (
              <button
                type="button"
                onClick={onPreviewFree}
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 bg-white hover:border-[#0056D2] hover:text-[#0056D2] text-[#475569] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-[#F2A900] text-[#F2A900]" />
                <span>{activeSpec.recommendedActionLabel}</span>
              </button>
            ) : (
              <Link
                href={
                  activeSpec.recommendedActionMode === 'trial'
                    ? '/pricing#plan-spotlight'
                    : coursePreviewHref
                }
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 bg-white hover:border-[#0056D2] hover:text-[#0056D2] text-[#475569] text-xs font-semibold whitespace-nowrap"
              >
                <span>{activeSpec.recommendedActionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}

            <Link
              href={coursePreviewHref}
              className="tap-link text-xs font-bold text-[#0056D2] hover:underline whitespace-nowrap"
            >
              Or explore Lesson 01 first →
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
