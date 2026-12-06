'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, CreditCard, Lock, ShieldCheck, X } from 'lucide-react';
import type { Course } from '@/lib/curriculum';
import {
  PRICING_PLANS,
  formatPlanPrice,
  type BillingCurrency,
  type PlanSkuId,
} from '@/lib/pricing';
import { getLocalPreviewSession, initiateZiinaCheckout } from '@/lib/storage';
import { FluidSheet } from './FluidPrimitives';

interface PaywallUpgradeModalProps {
  course: Course;
  reason: 'lessons' | 'certificate';
  lockedLessonNumber?: string;
  userId?: string | null;
  onClose: () => void;
}

export function PaywallUpgradeModal({
  course,
  reason,
  lockedLessonNumber,
  userId,
  onClose,
}: PaywallUpgradeModalProps) {
  const [currency, setCurrency] = useState<BillingCurrency>('AED');
  const [loadingSku, setLoadingSku] = useState<PlanSkuId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const proAnnual = PRICING_PLANS.pro_annual;
  const proMonthly = PRICING_PLANS.pro_monthly;
  const singleCourse = PRICING_PLANS.single_course;
  const certOffer = PRICING_PLANS.certificate_offer;

  const handleCheckout = async (skuId: PlanSkuId) => {
    setErrorMsg(null);
    setLoadingSku(skuId);

    const previewSession = getLocalPreviewSession();
    const resolvedPreviewId =
      userId && userId.startsWith('preview_')
        ? userId
        : previewSession?.userId ?? null;

    const result = await initiateZiinaCheckout({
      skuId,
      currency,
      courseId:
        skuId === 'single_course' || skuId === 'certificate_offer'
          ? course.id
          : undefined,
      trackId: skuId === 'track_bundle' ? course.track : undefined,
      previewUserId: resolvedPreviewId,
    });

    setLoadingSku(null);
    if (!result.ok || !result.checkoutUrl) {
      setErrorMsg(result.error || 'Unable to launch Ziina Checkout.');
      return;
    }

    window.location.assign(result.checkoutUrl);
  };

  return (
    <FluidSheet
      onClose={onClose}
      ariaLabelledBy="paywall-modal-title"
      maxWidthClass="max-w-3xl"
    >
      <div className="px-6 pt-3 pb-6 sm:px-8 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
              {reason === 'certificate'
                ? 'Verified Credential Minting'
                : `Unlock Lessons 04–12 · ${course.title}`}
            </p>
            <h2
              id="paywall-modal-title"
              className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#0F172A]"
            >
              {reason === 'certificate'
                ? 'Claim your employer-verifiable certificate'
                : `Continue into Lesson ${lockedLessonNumber ?? '04'} and your capstone`}
            </h2>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed max-w-2xl">
              {reason === 'certificate'
                ? 'Lessons 01–03 stay free for every learner. Choose the Paid Certificate Pass or upgrade to Pro / Lifetime Course access via Ziina.'
                : 'Lessons 01–03 are free. Unlock all remaining interactive sandboxes, rubric grading, and your verified capstone credential via Ziina.'}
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
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] border border-slate-200">
            {(['AED', 'USD'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  currency === curr
                    ? 'bg-[#0056D2] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
            <CreditCard className="w-3.5 h-3.5 text-[#0056D2]" />
            <span>Ziina Checkout · Card, Apple Pay &amp; Google Pay</span>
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

        <div className="grid md:grid-cols-2 gap-5">
          {/* Primary Recommended Option: Pro All-Access */}
          <div className="rounded-2xl bg-[#EFF6FF] border-2 border-[#0056D2] text-[#0F172A] p-6 flex flex-col justify-between shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
                {proAnnual.highlightLabel}
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#0F172A]">
                {proAnnual.name}
              </h3>
              <p className="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
                {formatPlanPrice(proAnnual, currency)}
                <span className="text-xs font-medium text-[#64748B] ml-1.5">
                  / year
                </span>
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Or {formatPlanPrice(proMonthly, currency)} monthly flexible plan
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#334155]">
                {proAnnual.features.slice(0, 3).map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2">
              <button
                type="button"
                disabled={loadingSku !== null}
                onClick={() => handleCheckout('pro_annual')}
                data-testid="paywall-checkout-pro-annual"
                className="tactile-press w-full py-2.5 px-4 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {loadingSku === 'pro_annual'
                  ? 'Connecting to Ziina...'
                  : `Unlock All 14 Courses · ${formatPlanPrice(proAnnual, currency)}`}
              </button>
              <button
                type="button"
                disabled={loadingSku !== null}
                onClick={() => handleCheckout('pro_monthly')}
                className="tactile-press w-full py-2 px-4 rounded-full border border-[#0056D2]/30 bg-white hover:bg-slate-50 text-[#0056D2] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {loadingSku === 'pro_monthly'
                  ? 'Connecting...'
                  : `Start Monthly · ${formatPlanPrice(proMonthly, currency)}/mo`}
              </button>
            </div>
          </div>

          {/* Course Lifetime or Paid Certificate Offer */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#003087]">
                {reason === 'certificate' ? certOffer.highlightLabel : 'One-Time Course Ownership'}
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#00205B]">
                {reason === 'certificate' ? certOffer.name : singleCourse.name}
              </h3>
              <p className="mt-2 text-2xl font-extrabold text-[#00205B] tabular-nums">
                {formatPlanPrice(
                  reason === 'certificate' ? certOffer : singleCourse,
                  currency
                )}
                <span className="text-xs font-medium text-[#00205B]/70 ml-1.5">
                  one-time
                </span>
              </p>
              <p className="mt-1 text-xs text-[#00205B]/75">
                {reason === 'certificate'
                  ? `Official verified credential for ${course.title}`
                  : `Lifetime unlock for ${course.title} (Modules 01–12 + Certificate)`}
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#00205B]/85">
                {(reason === 'certificate' ? certOffer.features : singleCourse.features)
                  .slice(0, 3)
                  .map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#003087] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2">
              <button
                type="button"
                disabled={loadingSku !== null}
                onClick={() =>
                  handleCheckout(
                    reason === 'certificate' ? 'certificate_offer' : 'single_course'
                  )
                }
                data-testid="paywall-checkout-single"
                className="tactile-press w-full py-2.5 px-4 rounded-full bg-[#00205B] hover:bg-[#003087] text-white text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
              >
                {reason === 'certificate' ? (
                  <Award className="w-3.5 h-3.5 text-[#F2A900]" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#F2A900]" />
                )}
                <span>
                  {loadingSku === 'single_course' || loadingSku === 'certificate_offer'
                    ? 'Connecting to Ziina...'
                    : reason === 'certificate'
                      ? `Claim Certificate Pass · ${formatPlanPrice(certOffer, currency)}`
                      : `Unlock This Course Forever · ${formatPlanPrice(singleCourse, currency)}`}
                </span>
              </button>

              <Link
                href={`/pricing?course=${encodeURIComponent(course.id)}`}
                className="block text-center text-xs font-bold text-[#003087] hover:underline py-1"
              >
                Compare Track Bundles &amp; Team Plans →
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-[#00205B]/70">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#003087]" />
            <span>Instant server-verified access immediately after Ziina confirmation.</span>
          </span>
        </div>
      </div>
    </FluidSheet>
  );
}
