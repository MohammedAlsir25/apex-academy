'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Course } from '@/lib/curriculum-types';
import {
  APEX_PLUS_STANDALONE_VALUE_USD,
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
} from '@/lib/storage';
import { FluidSheet } from './FluidPrimitives';
import { JoltHesitationCheckIn } from './JoltHesitationCheckIn';

interface PaywallUpgradeModalProps {
  course: Course;
  reason: 'lessons' | 'certificate';
  lockedLessonNumber?: string;
  userId?: string | null;
  entitlementGrants?: EntitlementGrant[];
  onTrialActivated?: (grant: EntitlementGrant) => void;
  onClose: () => void;
}

export function PaywallUpgradeModal({
  course,
  reason,
  lockedLessonNumber,
  userId,
  entitlementGrants = [],
  onTrialActivated,
  onClose,
}: PaywallUpgradeModalProps) {
  const [joltProfile] = useJoltProfile();
  const joltRecommendation = computeJoltRecommendation(joltProfile);
  const [currency, setCurrency] = useState<BillingCurrency>('USD');
  const [interval, setInterval] = useState<'annual' | 'monthly'>(() =>
    joltRecommendation.recommendedSku === 'pro_monthly' ? 'monthly' : 'annual'
  );
  const [loadingSku, setLoadingSku] = useState<PlanSkuId | null>(null);
  const [startingTrial, setStartingTrial] = useState(false);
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
              Get immediate access to all 14 capstone tracks, ${TOTAL_BONUS_STACK_VALUE_USD} in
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
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  interval === 'annual'
                    ? 'bg-[#0056D2] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Annual · Save 49%
              </button>
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  interval === 'monthly'
                    ? 'bg-[#0056D2] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Monthly
              </button>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-slate-200">
              {(['USD', 'AED'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                    currency === curr
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          <span
            data-testid="paywall-calm-assurance"
            className="inline-flex items-center gap-1.5 text-xs text-[#64748B]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F2A900]" />
            <span>Self-paced · Switch tracks or cancel in 1 click anytime</span>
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
              <p className="text-3xl font-extrabold text-[#0F172A] tabular-nums">
                {formatPlanPrice(selectedPlan, currency)}
                <span className="text-xs font-medium text-[#64748B] ml-1.5">
                  {interval === 'annual' ? '/ year' : '/ month'}
                </span>
              </p>
              <p className="text-[11px] font-semibold text-[#0056D2] tabular-nums">
                $0 today for {APEX_PLUS_TRIAL_DAYS} days · ${APEX_PLUS_STANDALONE_VALUE_USD} standalone value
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
                className="tactile-press w-full min-h-[48px] py-3 px-5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer disabled:opacity-60 shadow-[0_8px_22px_rgba(0,86,210,0.22)]"
              >
                {startingTrial
                  ? 'Activating 7-Day Free Trial...'
                  : `Start ${APEX_PLUS_TRIAL_DAYS}-Day Free Trial ($0 Today)`}
              </button>
            )}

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

            <p className="text-[11px] text-[#475569] text-center">
              $0 charged today · Automated Day-5 reminder before billing · Cancel in 1 click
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
