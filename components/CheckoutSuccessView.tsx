'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Loader2, ShieldAlert } from 'lucide-react';
import { PRICING_PLANS, type EntitlementGrant } from '@/lib/pricing';
import { getCourseById } from '@/lib/curriculum';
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
  const course = courseParam ? getCourseById(courseParam) : undefined;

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
        const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
        currentUid = data?.user?.id ?? null;
      } else {
        currentUid = getLocalPreviewSession()?.userId ?? null;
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
    <div className="min-h-screen flex flex-col bg-[#00205B] text-white">
      <header className="sticky top-0 z-40 w-full glass-midnight border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between">
          <Link href="/" aria-label="Apex Academy Home">
            <ApexLogo variant="dark" size="sm" />
          </Link>
          <Link
            href="/pricing"
            className="text-xs font-semibold text-white/80 hover:text-white"
          >
            All Plans
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg rounded-3xl bg-white text-[#00205B] p-8 shadow-2xl space-y-6">
          {state.loading ? (
            <div className="py-8 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-[#003087] animate-spin mx-auto" />
              <h1 className="text-xl font-extrabold">
                Verifying your Ziina payment...
              </h1>
              <p className="text-sm text-[#00205B]/75">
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
                  <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#003087]">
                    {state.sandboxPreview ? 'Ziina Sandbox Test Confirmed' : 'Payment Verified'}
                  </p>
                  <h1 className="text-2xl font-extrabold text-[#00205B]">
                    Access Unlocked
                  </h1>
                </div>
              </div>

              <div className="rounded-2xl bg-[#00205B]/[0.04] border border-[#00205B]/15 p-4 space-y-1.5 text-sm">
                <p className="font-bold text-[#00205B]">{grantLabel}</p>
                <p className="text-xs text-[#00205B]/75">
                  Reference ID:{' '}
                  <span className="font-mono font-semibold text-[#003087]">
                    {paymentIntentId}
                  </span>
                </p>
                {state.sandboxPreview && (
                  <p className="text-xs text-[#003087] pt-1">
                    Completed in local Ziina test preview mode because no live merchant API token is attached yet.
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={continueHref}
                  className="tactile-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-sm font-bold"
                >
                  <span>{course ? 'Continue to Course' : 'Open My Academy'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="tactile-press inline-flex items-center justify-center px-5 py-3 rounded-full border border-[#00205B]/20 hover:border-[#00205B] text-xs font-bold text-[#00205B]"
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
                  <h1 className="text-2xl font-extrabold text-[#00205B]">
                    Unable to confirm order yet
                  </h1>
                </div>
              </div>

              <p className="text-sm text-[#00205B]/80 leading-relaxed">
                {state.error}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={course ? `/pricing?course=${encodeURIComponent(course.id)}` : '/pricing'}
                  className="tactile-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#00205B] hover:bg-[#003087] text-white text-sm font-bold"
                >
                  <span>Return to Pricing</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/"
                  className="tactile-press inline-flex items-center justify-center px-5 py-3 rounded-full border border-[#00205B]/20 text-xs font-bold text-[#00205B]"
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
