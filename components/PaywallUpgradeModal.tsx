'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, CreditCard, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Course } from '@/lib/curriculum-types';
import {
  APEX_PLUS_TRIAL_DAYS,
  PRICING_PLANS,
  formatPlanPrice,
  hasClaimedSevenDayTrial,
  type BillingCurrency,
  type EntitlementGrant,
  type PlanSkuId,
} from '@/lib/pricing';
import {
  CAPSTONE_SHIP_GUARANTEE,
  TOTAL_BONUS_STACK_VALUE_USD,
} from '@/lib/grand-slam-offer';
import {
  computeJoltRecommendation,
  useJoltProfile,
} from '@/lib/jolt-conversion';
import {
  activateSevenDayTrial,
  getLocalPreviewSession,
  initiateZiinaCheckout,
  type EnrollmentRecord,
} from '@/lib/storage';
import {
  BECAUSE_RATIONALES,
  PRICE_REFERENCE_ANCHORS,
  computeCourseEndowment,
  formatBenchmarkPrice,
} from '@/lib/marketing-principles';
import {
  AttentionPulse,
  FluidSheet,
  LaborIllusionStepper,
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
} from './FluidPrimitives';
import { JoltHesitationCheckIn } from './JoltHesitationCheckIn';

const PAYWALL_TRIAL_STEPS = [
  { id: 'verify', label: 'Verifying learner account status' },
  { id: 'unlock', label: 'Unlocking Lessons 04–12 & bonus kits' },
  { id: 'activate', label: 'Activating 7-day free trial ($0 today)' },
];

interface PaywallUpgradeModalProps {
  course: Course;
  reason: 'lessons' | 'certificate';
  lockedLessonNumber?: string;
  userId?: string | null;
  learnerName?: string | null;
  enrollment?: EnrollmentRecord;
  entitlementGrants?: EntitlementGrant[];
  onTrialActivated?: (grant: EntitlementGrant) => void;
  onClose: () => void;
}

export function PaywallUpgradeModal({
  course,
  reason,
  lockedLessonNumber,
  userId,
  learnerName,
  enrollment,
  entitlementGrants = [],
  onTrialActivated,
  onClose,
}: PaywallUpgradeModalProps) {
  const [joltProfile] = useJoltProfile();
  const joltRecommendation = computeJoltRecommendation(joltProfile);
  const endowment = computeCourseEndowment(enrollment, course, learnerName);
  const [currency, setCurrency] = useState<BillingCurrency>('USD');
  const [interval, setInterval] = useState<'annual' | 'monthly'>(() =>
    joltRecommendation.recommendedSku === 'pro_monthly' ? 'monthly' : 'annual'
  );
  const [loadingSku, setLoadingSku] = useState<PlanSkuId | null>(null);
  const [startingTrial, setStartingTrial] = useState(false);
  const [trialStep, setTrialStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const proAnnual = PRICING_PLANS.pro_annual;
  const proMonthly = PRICING_PLANS.pro_monthly;
  const selectedPlan = interval === 'annual' ? proAnnual : proMonthly;
  const alreadyClaimedTrial = hasClaimedSevenDayTrial(entitlementGrants);

  const handleStartTrial = async () => {
    setErrorMsg(null);
    const previewSession = getLocalPreviewSession();
    const resolvedUserId = userId ?? previewSession?.userId ?? null;
    if (!resolvedUserId) {
      setErrorMsg('Please sign in or create a free account to activate your 7-day trial.');
      return;
    }

    setTrialStep(0);
    setStartingTrial(true);
    try {
      const res = await activateSevenDayTrial({
        previewUserId: resolvedUserId.startsWith('preview_') ? resolvedUserId : null,
      });

      if (!res.ok || !res.entitlement) {
        setErrorMsg(res.error || 'Unable to start your 7-day free trial.');
        return;
      }

      onTrialActivated?.(res.entitlement);
      onClose();
    } finally {
      setStartingTrial(false);
    }
  };

  useEffect(() => {
    if (!startingTrial) return;
    const t1 = window.setTimeout(() => setTrialStep(1), 180);
    const t2 = window.setTimeout(() => setTrialStep(2), 360);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [startingTrial]);

  const handleCheckout = async (skuId: PlanSkuId) => {
    setErrorMsg(null);
    setLoadingSku(skuId);

    const previewSession = getLocalPreviewSession();
    const resolvedPreviewId =
      userId && userId.startsWith('preview_')
        ? userId
        : previewSession?.userId ?? null;

    try {
      const result = await initiateZiinaCheckout({
        skuId,
        currency,
        courseId: course.id,
        previewUserId: resolvedPreviewId,
      });

      if (!result.ok || !result.checkoutUrl) {
        setErrorMsg(result.error || 'Unable to launch Ziina Checkout.');
        return;
      }

      window.location.assign(result.checkoutUrl);
    } finally {
      setLoadingSku(null);
    }
  };

  return (
    <FluidSheet
      onClose={onClose}
      ariaLabelledBy="paywall-modal-title"
      maxWidthClass="max-w-2xl"
      transformOrigin="center center"
    >
      <div className="px-6 pt-3 pb-6 sm:px-8 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
              {reason === 'certificate'
                ? 'Apex Plus · Verified Credential Minting'
                : `Apex Plus · Unlock Lessons 04–12 in ${course.title}`}
            </p>
            <h2
              id="paywall-modal-title"
              className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#0F172A]"
            >
              {reason === 'certificate'
                ? `Start your ${APEX_PLUS_TRIAL_DAYS}-day free trial to mint credentials`
                : `Unlock Lesson ${lockedLessonNumber ?? '04'} & all 14 courses free for ${APEX_PLUS_TRIAL_DAYS} days`}
            </h2>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              Get immediate access to all 14 capstone courses, ${TOTAL_BONUS_STACK_VALUE_USD} in
              portfolio templates, and unlimited verified certificates. Cancel anytime before day 7.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade options"
            className="tactile-press p-2 rounded-full bg-slate-200/70 hover:bg-slate-200 text-[#0F172A] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-slate-200">
              <button
                type="button"
                onClick={() => setInterval('annual')}
                className={`relative px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  interval === 'annual'
                    ? 'text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {interval === 'annual' && (
                  <motion.span
                    layoutId="paywall-interval-pill"
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-md bg-[#0056D2] shadow-xs"
                  />
                )}
                <span className="relative z-10">Annual · Save 49%</span>
              </button>
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={`relative px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  interval === 'monthly'
                    ? 'text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {interval === 'monthly' && (
                  <motion.span
                    layoutId="paywall-interval-pill"
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-md bg-[#0056D2] shadow-xs"
                  />
                )}
                <span className="relative z-10">Monthly</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-slate-200">
              {(['USD', 'AED'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`relative px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                    currency === curr
                      ? 'text-[#0F172A]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {currency === curr && (
                    <motion.span
                      layoutId="paywall-currency-pill"
                      transition={SPRING_CRITICALLY_DAMPED}
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{curr}</span>
                </button>
              ))}
            </div>
          </div>

          <span
            data-testid="paywall-calm-assurance"
            className="inline-flex items-center gap-1.5 text-xs text-[#64748B]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F2A900]" />
            <span>Self-paced · Switch courses or cancel in 1 click anytime</span>
          </span>
        </div>
      </div>

      <div data-sheet-body className="bg-white text-[#0F172A] p-6 sm:p-8 space-y-5 overflow-y-auto">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Endowment Effect: Learner Draft Ownership + Live Personalized Certificate Preview */}
        <div
          data-testid="paywall-endowment-preview"
          className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0F172A]">
              Your Owned Draft Progress
            </span>
            <span className="font-semibold text-[#0056D2] tabular-nums">
              <RollingNumber value={endowment.completedLessons} duration={0.4} />/{endowment.totalLessons} Lessons ·{' '}
              <RollingNumber value={endowment.savedCodeLines} duration={0.45} /> Saved Code Lines ·{' '}
              <RollingNumber value={endowment.progressPct} suffix="%" duration={0.45} /> Complete
            </span>
          </div>

          {/* Live Personalized Certificate Draft Card */}
          <div className="rounded-xl bg-white border border-[#F2A900]/75 p-4 flex items-center justify-between gap-4 shadow-2xs">
            <div className="min-w-0 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#0056D2]">
                Reserved Credential Draft · {course.track}
              </p>
              <p className="text-base font-extrabold text-[#0F172A] truncate">
                {endowment.recipientName}
              </p>
              <p className="text-xs text-[#475569] truncate">
                {course.title} — <span className="font-semibold text-[#0F172A]">{course.capstoneTitle}</span>
              </p>
              <p className="text-[11px] font-mono text-[#64748B] truncate">
                Draft ID: {endowment.draftVerificationId} · 100-Pt Rubric (&ge;80/100)
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#00205B] border-2 border-[#F2A900] text-[#F2A900] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Unified Apex Plus Single-Offer Card */}
        <div
          data-testid="paywall-apex-plus"
          className="rounded-2xl bg-[#EFF6FF] border-2 border-[#0056D2] text-[#0F172A] p-6 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
                <Sparkles className="w-3.5 h-3.5 text-[#F2A900]" />
                <span>{selectedPlan.highlightLabel}</span>
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                {selectedPlan.name}
              </h3>
            </div>

            <div className="text-left sm:text-right">
              <div className="flex items-baseline sm:justify-end gap-2">
                <span className="text-xs font-semibold text-[#64748B] line-through tabular-nums">
                  {formatBenchmarkPrice(
                    PRICE_REFERENCE_ANCHORS.standaloneBundleUsd,
                    PRICE_REFERENCE_ANCHORS.standaloneBundleAed,
                    currency
                  )}
                </span>
                <p className="text-3xl font-extrabold text-[#0F172A] tabular-nums">
                  <AttentionPulse changeKey={`${interval}-${currency}`}>
                    <RollingNumber
                      value={currency === 'AED' ? selectedPlan.priceAed : selectedPlan.priceUsd}
                      prefix={currency === 'USD' ? '$' : ''}
                      suffix={currency === 'AED' ? ' AED' : ''}
                      duration={0.38}
                    />
                  </AttentionPulse>
                  <span className="text-xs font-medium text-[#64748B] ml-1.5">
                    {interval === 'annual' ? '/ year' : '/ month'}
                  </span>
                </p>
              </div>
              <p className="text-[11px] font-semibold text-[#0056D2] tabular-nums">
                $0 today for {APEX_PLUS_TRIAL_DAYS} days · Save 76% vs. standalone courses
              </p>
            </div>
          </div>

          <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
            {selectedPlan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 pt-1">
            {!alreadyClaimedTrial && (
              <button
                type="button"
                disabled={startingTrial || loadingSku !== null}
                onClick={() => void handleStartTrial()}
                data-testid="paywall-start-trial"
                className="squash-cta w-full min-h-[48px] py-3 px-5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer disabled:opacity-60 shadow-[0_8px_22px_rgba(0,86,210,0.22)]"
              >
                {startingTrial
                  ? 'Activating 7-Day Free Trial...'
                  : `Start ${APEX_PLUS_TRIAL_DAYS}-Day Free Trial ($0 Today)`}
              </button>
            )}

            <AnimatePresence initial={false}>
              {startingTrial && (
                <LaborIllusionStepper
                  steps={PAYWALL_TRIAL_STEPS}
                  activeStep={trialStep}
                  title="Activating your 7-day trial"
                />
              )}
            </AnimatePresence>

            <button
              type="button"
              disabled={loadingSku !== null || startingTrial}
              onClick={() => handleCheckout(selectedPlan.id)}
              data-testid="paywall-checkout-pro-annual"
              className={`tactile-press w-full min-h-[44px] py-2.5 px-5 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors ${
                alreadyClaimedTrial
                  ? 'bg-[#0056D2] hover:bg-[#0041A3] text-white shadow-sm'
                  : 'border border-[#0056D2]/35 bg-white hover:bg-slate-50 text-[#0056D2]'
              }`}
            >
              {loadingSku === selectedPlan.id
                ? 'Connecting to Ziina...'
                : `Subscribe Now via Ziina · ${formatPlanPrice(selectedPlan, currency)}${
                    interval === 'annual' ? '/yr' : '/mo'
                  }`}
            </button>

            <p className="text-[11px] text-[#334155] text-center font-medium">
              {reason === 'certificate'
                ? BECAUSE_RATIONALES.paywallCertificateGate
                : BECAUSE_RATIONALES.paywallLessonsGate}
            </p>
            <p className="text-[11px] text-[#475569] text-center">
              {BECAUSE_RATIONALES.freeTrialCta}
            </p>
          </div>
        </div>

        {/* JOLT Compact Hesitation Resolver for FOMU */}
        <JoltHesitationCheckIn variant="compact" coursePreviewHref="/courses" />

        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#334155]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <ShieldCheck className="w-4 h-4 text-[#F2A900]" />
            <span>{CAPSTONE_SHIP_GUARANTEE.headline}</span>
          </span>
          <Link
            href={`/pricing?course=${encodeURIComponent(course.id)}`}
            className="font-bold text-[#0056D2] hover:underline"
          >
            View Full Value Stack &amp; Team Plans →
          </Link>
        </div>

        <div className="pt-1 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-[#0056D2]" />
            <span>
              Ziina Checkout · Instant server-verified access &amp; 30-day conditional guarantee.
            </span>
          </span>
        </div>
      </div>
    </FluidSheet>
  );
}
