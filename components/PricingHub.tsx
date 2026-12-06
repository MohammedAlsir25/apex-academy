'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { COURSES, type DisciplineTrack } from '@/lib/curriculum';
import {
  PRICING_PLANS,
  TRACK_BUNDLES,
  formatPlanPrice,
  hasProOrTeamAccess,
  type BillingCurrency,
  type EntitlementGrant,
  type PlanSkuId,
} from '@/lib/pricing';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  fetchUserEntitlements,
  getLocalPreviewSession,
  initiateZiinaCheckout,
} from '@/lib/storage';
import { ApexLogo } from './ApexLogo';

export function PricingHub() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCourseParam = searchParams.get('course') ?? COURSES[0].id;

  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('annual');
  const [currency, setCurrency] = useState<BillingCurrency>('AED');
  const initialCourseObj = COURSES.find((c) => c.id === initialCourseParam) ?? COURSES[0];
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseObj.id);
  const [selectedTrack, setSelectedTrack] = useState<DisciplineTrack>(
    TRACK_BUNDLES.some((b) => b.track === initialCourseObj.track)
      ? initialCourseObj.track
      : TRACK_BUNDLES[0].track
  );
  const [offerCourseId, setOfferCourseId] = useState<string>(initialCourseObj.id);
  const [trackManuallyChosen, setTrackManuallyChosen] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [entitlements, setEntitlements] = useState<EntitlementGrant[]>([]);
  const [ziinaStatus, setZiinaStatus] = useState<{
    configured: boolean;
    testMode: boolean;
  }>({ configured: false, testMode: true });
  const [loadingSku, setLoadingSku] = useState<PlanSkuId | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // B2B Team & Employer Inquiry Form State
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [planInterest, setPlanInterest] = useState<
    'team_seats' | 'employer_verification' | 'enterprise_bundle'
  >('team_seats');
  const [teamSize, setTeamSize] = useState<number>(10);
  const [notes, setNotes] = useState('');
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState<string | null>(null);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      let currentUid: string | null = null;
      if (isSupabaseConfigured) {
        const supabase = getSupabaseClient();
        const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
        currentUid = data?.user?.id ?? null;
      } else {
        currentUid = getLocalPreviewSession()?.userId ?? null;
      }

      if (!active) return;
      setUserId(currentUid);

      const [plansRes, loadedEnts] = await Promise.all([
        fetch('/api/billing/plans', { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        currentUid ? fetchUserEntitlements(currentUid) : Promise.resolve([]),
      ]);

      if (!active) return;
      if (plansRes?.ziina) {
        setZiinaStatus({
          configured: Boolean(plansRes.ziina.configured),
          testMode: Boolean(plansRes.ziina.testMode),
        });
      }
      setEntitlements(loadedEnts);
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const activeProPlan =
    billingInterval === 'annual' ? PRICING_PLANS.pro_annual : PRICING_PLANS.pro_monthly;
  const singleCoursePlan = PRICING_PLANS.single_course;
  const bundlePlan = PRICING_PLANS.track_bundle;
  const certOfferPlan = PRICING_PLANS.certificate_offer;
  const teamPlan = PRICING_PLANS.team_5_seats;
  const employerPlan = PRICING_PLANS.employer_verify;

  const isPro = hasProOrTeamAccess(entitlements);

  const handleCheckout = async (
    skuId: PlanSkuId,
    options?: { courseId?: string; trackId?: DisciplineTrack }
  ) => {
    setCheckoutError(null);

    const previewSession = getLocalPreviewSession();
    const effectiveUserId = userId ?? previewSession?.userId ?? null;

    if (!effectiveUserId) {
      const nextUrl = `/pricing?course=${encodeURIComponent(
        options?.courseId ?? selectedCourseId
      )}`;
      router.push(`/signup?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    setLoadingSku(skuId);
    const res = await initiateZiinaCheckout({
      skuId,
      currency,
      courseId: options?.courseId,
      trackId: options?.trackId,
      previewUserId: effectiveUserId.startsWith('preview_') ? effectiveUserId : null,
    });
    setLoadingSku(null);

    if (!res.ok || !res.checkoutUrl) {
      setCheckoutError(res.error || 'Unable to start Ziina Checkout.');
      return;
    }

    window.location.assign(res.checkoutUrl);
  };

  const handleTeamInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);
    setInquiryMessage(null);
    setInquirySubmitting(true);

    try {
      const res = await fetch('/api/billing/team-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactEmail,
          planInterest,
          teamSize,
          notes,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setInquiryError(data.error || 'Please check your inquiry details.');
      } else {
        setInquiryMessage(
          data.message || 'Thank you! Our partnerships team has recorded your inquiry.'
        );
        setCompanyName('');
        setNotes('');
      }
    } catch {
      setInquiryError('Network error while submitting your inquiry.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* 3-Zone Top Navigation */}
      <header className="sticky top-0 z-40 w-full glass-daylight border-b border-slate-200/90">
        <div className="max-w-[1280px] mx-auto px-6 h-18 flex items-center justify-between gap-8">
          <Link href="/" aria-label="Apex Academy Home" className="shrink-0">
            <ApexLogo variant="light" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#334155]">
            <Link href="/#catalog" className="hover:text-[#0056D2] whitespace-nowrap shrink-0">
              Catalog
            </Link>
            <Link href="/#scaffolding" className="hover:text-[#0056D2] whitespace-nowrap shrink-0">
              Scaffolding
            </Link>
            <Link href="/#faq" className="hover:text-[#0056D2] whitespace-nowrap shrink-0">
              FAQ
            </Link>
            <a href="#business" className="hover:text-[#0056D2] whitespace-nowrap shrink-0">
              Teams &amp; Hiring
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {userId ? (
              <Link
                href="/"
                className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-5 py-2 rounded-full border border-slate-300 bg-white hover:border-[#0056D2] hover:text-[#0056D2] text-[#0F172A] text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Academy</span>
              </Link>
            ) : (
              <Link
                href="/signin?next=/pricing"
                className="tactile-press inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full border border-slate-300 bg-white hover:border-[#0056D2] hover:text-[#0056D2] text-[#0F172A] text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Header + Controls */}
        <section className="py-14 sm:py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 text-center">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
              Transparent Plans · Ziina Checkout
            </p>
            <h1 className="mt-2.5 text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.08] text-[#0F172A] text-balance max-w-3xl mx-auto">
              Start free with real sandboxes. Upgrade only when you’re ready to ship.
            </h1>
            <p className="mt-4 text-base text-[#475569] max-w-2xl mx-auto leading-relaxed">
              Explore Lessons 01–03 free across every track, purchase a single course or career bundle once, go all-in with Apex Pro, or mint an official verified certificate on its own.
            </p>

            {/* Controls: Billing Interval & Currency */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <div
                role="group"
                aria-label="Subscription billing interval"
                className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => setBillingInterval('monthly')}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    billingInterval === 'monthly'
                      ? 'bg-[#0056D2] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingInterval('annual')}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    billingInterval === 'annual'
                      ? 'bg-[#0056D2] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Annual · Save 33%
                </button>
              </div>

              <div
                role="group"
                aria-label="Checkout display currency"
                className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-slate-200"
              >
                {(['AED', 'USD'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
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

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#0056D2]" />
                <span>Powered by Ziina (Card, Apple Pay, Google Pay)</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {ziinaStatus.configured
                  ? ziinaStatus.testMode
                    ? 'Ziina Test Mode Active'
                    : 'Live Ziina Settlement Active'
                  : 'Sandbox Preview Ready (Connect ZIINA_API_TOKEN for live checkout)'}
              </span>
            </div>

            {isPro && (
              <div className="mt-6 max-w-xl mx-auto rounded-xl bg-[#EFF6FF] border border-[#0056D2]/25 px-5 py-3 text-xs font-semibold text-[#0056D2]">
                Your account already has active Apex Pro / Team access across all 14 courses.
              </div>
            )}

            {checkoutError && (
              <div
                role="alert"
                className="mt-6 max-w-xl mx-auto rounded-xl bg-red-50 border border-red-200 px-5 py-3 text-xs font-semibold text-red-700"
              >
                {checkoutError}
              </div>
            )}
          </div>
        </section>

        {/* Core Learner Pricing Grid */}
        <section className="py-16 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-3 gap-7 items-stretch">
            {/* Tier 1: Pro All-Access (Primary Anchor) */}
            <article
              data-testid="pricing-card-pro"
              className="rounded-2xl bg-white text-[#0F172A] p-7 shadow-[0_20px_50px_rgba(0,86,210,0.12)] border-2 border-[#0056D2] flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
                  {activeProPlan.highlightLabel}
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#0F172A]">
                  {activeProPlan.name}
                </h2>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                  {activeProPlan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-slate-200 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-[#0F172A] tabular-nums">
                    {formatPlanPrice(activeProPlan, currency)}
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    {activeProPlan.intervalLabel}
                  </span>
                </div>

                <ul className="mt-5 space-y-3 text-sm text-[#334155]">
                  {activeProPlan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0056D2] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={loadingSku !== null}
                onClick={() => handleCheckout(activeProPlan.id)}
                data-testid="checkout-btn-pro"
                className="tactile-press mt-7 w-full min-h-[48px] py-3.5 px-5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(0,86,210,0.22)]"
              >
                <span>
                  {loadingSku === activeProPlan.id
                    ? 'Redirecting to Ziina...'
                    : userId
                      ? `Pay with Ziina · ${formatPlanPrice(activeProPlan, currency)}`
                      : 'Sign Up & Start Pro via Ziina'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>

            {/* Tier 2: Single Course Lifetime */}
            <article
              data-testid="pricing-card-single-course"
              className="rounded-2xl bg-white border border-slate-200 p-7 flex flex-col justify-between shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
                  Pay Once · Own Forever
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#0F172A]">
                  {singleCoursePlan.name}
                </h2>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                  {singleCoursePlan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-slate-200 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-[#0F172A] tabular-nums">
                    {formatPlanPrice(singleCoursePlan, currency)}
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    {singleCoursePlan.intervalLabel}
                  </span>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="pricing-single-course-select"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Select course to unlock
                  </label>
                  <select
                    id="pricing-single-course-select"
                    value={selectedCourseId}
                    onChange={(e) => {
                      const nextCourseId = e.target.value;
                      setSelectedCourseId(nextCourseId);
                      setOfferCourseId(nextCourseId);
                      if (!trackManuallyChosen) {
                        const matched = COURSES.find((c) => c.id === nextCourseId);
                        if (matched && TRACK_BUNDLES.some((b) => b.track === matched.track)) {
                          setSelectedTrack(matched.track);
                        }
                      }
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                  >
                    {COURSES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#334155]">
                  {singleCoursePlan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={loadingSku !== null}
                onClick={() =>
                  handleCheckout('single_course', { courseId: selectedCourseId })
                }
                data-testid="checkout-btn-single-course"
                className="tactile-press mt-7 w-full min-h-[48px] py-3.5 px-5 rounded-full border border-slate-300 bg-white hover:bg-[#0056D2] hover:border-[#0056D2] hover:text-white text-[#0F172A] text-sm font-bold cursor-pointer disabled:opacity-60 transition-colors"
              >
                {loadingSku === 'single_course'
                  ? 'Redirecting to Ziina...'
                  : `Buy Course · ${formatPlanPrice(singleCoursePlan, currency)}`}
              </button>
            </article>

            {/* Tier 3: Career Track Bundle */}
            <article
              data-testid="pricing-card-track-bundle"
              className="rounded-2xl bg-white border border-slate-200 p-7 flex flex-col justify-between shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#0056D2]">
                  {bundlePlan.highlightLabel}
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#0F172A]">
                  {bundlePlan.name}
                </h2>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                  {bundlePlan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-slate-200 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-[#0F172A] tabular-nums">
                    {formatPlanPrice(bundlePlan, currency)}
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    {bundlePlan.intervalLabel}
                  </span>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="pricing-track-select"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Select discipline track
                  </label>
                  <select
                    id="pricing-track-select"
                    value={selectedTrack}
                    onChange={(e) => {
                      setTrackManuallyChosen(true);
                      setSelectedTrack(e.target.value as DisciplineTrack);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                  >
                    {TRACK_BUNDLES.map((b) => (
                      <option key={b.track} value={b.track}>
                        {b.track}
                      </option>
                    ))}
                  </select>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#334155]">
                  {bundlePlan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={loadingSku !== null}
                onClick={() =>
                  handleCheckout('track_bundle', { trackId: selectedTrack })
                }
                data-testid="checkout-btn-track-bundle"
                className="tactile-press mt-7 w-full min-h-[48px] py-3.5 px-5 rounded-full border border-slate-300 bg-white hover:bg-[#0056D2] hover:border-[#0056D2] hover:text-white text-[#0F172A] text-sm font-bold cursor-pointer disabled:opacity-60 transition-colors"
              >
                {loadingSku === 'track_bundle'
                  ? 'Redirecting to Ziina...'
                  : `Unlock Track Bundle · ${formatPlanPrice(bundlePlan, currency)}`}
              </button>
            </article>
          </div>

          {/* Introductory Offer: Free Lessons + Paid Verified Certificate */}
          <div className="max-w-[1200px] mx-auto px-6 mt-10">
            <div
              data-testid="pricing-certificate-offer"
              className="rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 grid lg:grid-cols-12 gap-6 items-center shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
            >
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0056D2]">
                  Introductory Offer · Free Lessons + Paid Verified Credential
                </p>
                <h3 className="mt-1.5 text-2xl font-extrabold text-[#0F172A]">
                  {certOfferPlan.name} ·{' '}
                  <span className="text-[#0056D2] tabular-nums">
                    {formatPlanPrice(certOfferPlan, currency)}
                  </span>
                </h3>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed max-w-2xl">
                  {certOfferPlan.tagline} Ideal for learners testing our interactive sandboxes free who want an employer-verified certificate &amp; cryptographic ID on completion.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
                <select
                  aria-label="Course for Verified Certificate Pass"
                  value={offerCourseId}
                  onChange={(e) => setOfferCourseId(e.target.value)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                >
                  {COURSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={loadingSku !== null}
                  onClick={() =>
                    handleCheckout('certificate_offer', { courseId: offerCourseId })
                  }
                  data-testid="checkout-btn-cert-offer"
                  className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-full border border-[#0056D2]/30 bg-[#EFF6FF] hover:bg-[#0056D2] text-[#0056D2] hover:text-white text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60 transition-colors"
                >
                  <Award className="w-4 h-4" />
                  <span>
                    {loadingSku === 'certificate_offer'
                      ? 'Redirecting to Ziina...'
                      : `Claim Certificate Offer · ${formatPlanPrice(certOfferPlan, currency)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* B2B Teams & Employer Talent Verification */}
        <section id="business" className="py-16 bg-white">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0056D2]">
                B2B Revenue · Teams &amp; Employer Verification
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#0F172A] text-balance">
                Upskill engineering teams and verify graduate talent directly
              </h2>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
                {/* Team 5-Seat Plan */}
                <article className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                      <Users className="w-4 h-4 text-[#F2A900]" />
                      <span>{teamPlan.highlightLabel}</span>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                      {teamPlan.name}
                    </h3>
                    <p className="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
                      {formatPlanPrice(teamPlan, currency)}
                      <span className="text-xs font-normal text-[#64748B] ml-1.5">
                        / year
                      </span>
                    </p>
                    <ul className="mt-4 space-y-2 text-xs text-[#334155]">
                      {teamPlan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled={loadingSku !== null}
                    onClick={() => handleCheckout('team_5_seats')}
                    data-testid="checkout-btn-team"
                    className="tactile-press mt-6 w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {loadingSku === 'team_5_seats'
                      ? 'Redirecting...'
                      : `Purchase 5 Seats · ${formatPlanPrice(teamPlan, currency)}`}
                  </button>
                </article>

                {/* Employer Talent Verification Pass */}
                <article className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                      <ShieldCheck className="w-4 h-4 text-[#F2A900]" />
                      <span>{employerPlan.highlightLabel}</span>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                      {employerPlan.name}
                    </h3>
                    <p className="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
                      {formatPlanPrice(employerPlan, currency)}
                      <span className="text-xs font-normal text-[#64748B] ml-1.5">
                        / year
                      </span>
                    </p>
                    <ul className="mt-4 space-y-2 text-xs text-[#334155]">
                      {employerPlan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled={loadingSku !== null}
                    onClick={() => handleCheckout('employer_verify')}
                    data-testid="checkout-btn-employer"
                    className="tactile-press mt-6 w-full min-h-[44px] py-2.5 px-4 rounded-full border border-slate-300 bg-white hover:bg-[#0056D2] hover:border-[#0056D2] hover:text-white text-[#0F172A] text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
                  >
                    {loadingSku === 'employer_verify'
                      ? 'Redirecting...'
                      : `Activate Employer Pass · ${formatPlanPrice(employerPlan, currency)}`}
                  </button>
                </article>
              </div>

              {/* Custom B2B Team / Hiring Partner Form */}
              <form
                onSubmit={handleTeamInquirySubmit}
                data-testid="b2b-inquiry-form"
                className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] p-6 sm:p-7 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                  <Building2 className="w-4 h-4 text-[#F2A900]" />
                  <span>Custom Cohort or Hiring Partnership</span>
                </div>
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  Need 10+ seats or candidate dossier access?
                </h3>

                <div>
                  <label htmlFor="b2b-company" className="block text-xs font-bold mb-1">
                    Company Name
                  </label>
                  <input
                    id="b2b-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Engineering LLC"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                  />
                </div>

                <div>
                  <label htmlFor="b2b-email" className="block text-xs font-bold mb-1">
                    Work Email
                  </label>
                  <input
                    id="b2b-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="hiring@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="b2b-plan" className="block text-xs font-bold mb-1">
                      Focus Area
                    </label>
                    <select
                      id="b2b-plan"
                      value={planInterest}
                      onChange={(e) =>
                        setPlanInterest(
                          e.target.value as
                            | 'team_seats'
                            | 'employer_verification'
                            | 'enterprise_bundle'
                        )
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-[#0F172A]"
                    >
                      <option value="team_seats">Team Upskilling Seats</option>
                      <option value="employer_verification">Employer Verification</option>
                      <option value="enterprise_bundle">Team + Hiring Bundle</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="b2b-size" className="block text-xs font-bold mb-1">
                      Seat Count
                    </label>
                    <input
                      id="b2b-size"
                      type="number"
                      min={1}
                      max={5000}
                      value={teamSize}
                      onChange={(e) => setTeamSize(Number(e.target.value) || 5)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#0F172A] tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="b2b-notes" className="block text-xs font-bold mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    id="b2b-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Target tracks, onboarding timeline, or recruiting roles..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#0F172A] focus:outline-none focus:border-[#0056D2]"
                  />
                </div>

                {inquiryError && (
                  <p role="alert" className="text-xs font-semibold text-red-700">
                    {inquiryError}
                  </p>
                )}
                {inquiryMessage && (
                  <p role="status" className="text-xs font-semibold text-emerald-700">
                    {inquiryMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={inquirySubmitting}
                  className="tactile-press w-full min-h-[44px] py-3 rounded-full bg-[#0F172A] hover:bg-[#0056D2] text-white text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {inquirySubmitting ? 'Submitting Inquiry...' : 'Request Custom Team Proposal'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
