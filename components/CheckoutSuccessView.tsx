'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Loader2, ShieldAlert } from 'lucide-react';
import { PRICING_PLANS, type EntitlementGrant } from '@/lib/pricing';
import { getCourseSummaryById } from '@/lib/catalog-index';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  getLocalPreviewSession,
  loadLocalState,
  saveLocalState,
  verifyZiinaOrder,
} from '@/lib/storage';
import { ApexLogo } from './ApexLogo';

export function CheckoutSuccessView() {
  const searchParams = useSearchParams();
  const paymentIntentId = searchParams.get('id') ?? '';
  const courseParam = searchParams.get('course') ?? '';
  const course = courseParam ? getCourseSummaryById(courseParam) : undefined;

  const [state, setState] = useState<{
    loading: boolean;
    ok: boolean;
    sandboxPreview: boolean;
    entitlement?: EntitlementGrant;
    error?: string;
  }>({
    loading: true,
    ok: false,
    sandboxPreview: false,
  });

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!paymentIntentId.trim()) {
        if (!active) return;
        setState({
          loading: false,
          ok: false,
          sandboxPreview: false,
          error: 'Missing Ziina Payment Intent ID in the return URL.',
        });
        return;
      }

      let currentUid: string | null = null;
      if (isSupabaseConfigured) {
        const supabase = getSupabaseClient();
        try {
          const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
          currentUid = data?.user?.id ?? null;
        } catch {
          currentUid = null;
        }
      }
      if (!currentUid) {
        const fallbackRes = await fetch('/api/auth/fallback', { method: 'GET', cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        currentUid = fallbackRes?.user?.userId ?? getLocalPreviewSession()?.userId ?? null;
      }

      const res = await verifyZiinaOrder({
        paymentIntentId: paymentIntentId.trim(),
        previewUserId:
          currentUid && currentUid.startsWith('preview_') ? currentUid : null,
      });

      if (!active) return;

      if (res.ok && res.entitlement && currentUid) {
        const local = loadLocalState(currentUid);
        const existing = local.entitlements ?? [];
        const deduped = [
          res.entitlement,
          ...existing.filter((g) => g.id !== res.entitlement!.id),
        ];
        saveLocalState({
          ...local,
          entitlements: deduped,
        });
      }

      setState({
        loading: false,
        ok: Boolean(res.ok),
        sandboxPreview: Boolean(res.sandboxPreview),
        entitlement: res.entitlement,
        error: res.ok
          ? undefined
          : res.error ||
            `Payment status is currently "${res.status ?? 'pending'}". Please refresh or contact support if already charged.`,
      });
    }

    void verify();
    return () => {
      active = false;
    };
  }, [paymentIntentId]);

  const grantLabel = (() => {
    if (!state.entitlement) return 'Unlocked Access';
    switch (state.entitlement.grantType) {
      case 'pro_subscription':
        return PRICING_PLANS.pro_annual.name;
      case 'course_unlock':
        return course ? `${course.title} (Lifetime)` : PRICING_PLANS.single_course.name;
      case 'bundle_unlock':
        return state.entitlement.trackId
          ? `${state.entitlement.trackId} Bundle`
          : PRICING_PLANS.track_bundle.name;
      case 'certificate_offer':
        return PRICING_PLANS.certificate_offer.name;
      case 'team_seat':
        return PRICING_PLANS.team_5_seats.name;
      case 'employer_verify':
        return PRICING_PLANS.employer_verify.name;
      default:
        return 'Unlocked Access';
    }
  })();

  const continueHref = course
    ? `/?enroll=${encodeURIComponent(course.id)}`
    : '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] bg-architectural-grid text-[#0F172A]">
      <header className="sticky top-0 z-40 w-full glass-daylight border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between">
          <Link href="/" aria-label="Apex Academy Home">
            <ApexLogo variant="light" size="sm" />
          </Link>
          <Link
            href="/pricing"
            className="text-xs font-semibold text-[#475569] hover:text-[#0056D2] transition-colors"
          >
            All Plans
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 text-[#0F172A] p-8 shadow-xl space-y-6">
          {state.loading ? (
            <div className="py-8 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-[#0056D2] animate-spin mx-auto" />
              <h1 className="text-xl font-extrabold text-[#0F172A]">
                Verifying your Ziina payment...
              </h1>
              <p className="text-sm text-[#475569]">
                Confirming your order status on the server and unlocking your workspace access.
              </p>
            </div>
          ) : state.ok ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F2A900] text-[#00205B] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                    {state.sandboxPreview ? 'Ziina Test Payment Confirmed' : 'Payment Verified'}
                  </p>
                  <h1 className="text-2xl font-extrabold text-[#0F172A]">
                    Access Unlocked
                  </h1>
                </div>
              </div>

              <div className="rounded-2xl bg-[#EFF6FF] border border-[#0056D2]/20 p-4 space-y-1.5 text-sm">
                <p className="font-bold text-[#0F172A]">{grantLabel}</p>
                <p className="text-xs text-[#475569]">
                  Reference ID:{' '}
                  <span className="font-mono font-semibold text-[#0056D2]">
                    {paymentIntentId}
                  </span>
                </p>
                {state.sandboxPreview && (
                  <p className="text-xs text-[#0056D2] pt-1">
                    Completed in local Ziina test preview mode because no live merchant API token is attached yet.
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={continueHref}
                  className="tactile-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold shadow-sm"
                >
                  <span>{course ? 'Continue to Course' : 'Open My Academy'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="tactile-press inline-flex items-center justify-center px-5 py-3 rounded-full border border-slate-300 hover:border-[#0056D2] text-xs font-bold text-[#0F172A]"
                >
                  View Plans
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.05em] text-red-700">
                    Verification Incomplete
                  </p>
                  <h1 className="text-2xl font-extrabold text-[#0F172A]">
                    Unable to confirm order yet
                  </h1>
                </div>
              </div>

              <p className="text-sm text-[#475569] leading-relaxed">
                {state.error}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={course ? `/pricing?course=${encodeURIComponent(course.id)}` : '/pricing'}
                  className="tactile-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold"
                >
                  <span>Return to Pricing</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/"
                  className="tactile-press inline-flex items-center justify-center px-5 py-3 rounded-full border border-slate-300 hover:border-[#0056D2] text-xs font-bold text-[#0F172A]"
                >
                  Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
