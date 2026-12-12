'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Play,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  CAPSTONE_SHIP_GUARANTEE,
  TOTAL_BONUS_STACK_VALUE_USD,
  VALUE_EQUATION_LEVERS,
  VALUE_STACK_BONUSES,
  downloadMarkdownFile,
  type ValueStackBonus,
} from '@/lib/grand-slam-offer';
import {
  BECAUSE_RATIONALES,
  CREDENTIAL_RIGOR_PILLARS,
  PRICE_REFERENCE_ANCHORS,
} from '@/lib/marketing-principles';
import { RollingNumber, ScrollReveal, useActiveCohortWindow } from './FluidPrimitives';
import { JoltPlanRecommender } from './JoltPlanRecommender';
import { JoltHesitationCheckIn } from './JoltHesitationCheckIn';

const BONUS_ICON_MAP: Record<ValueStackBonus['id'], React.ComponentType<{ className?: string }>> = {
  readme_template: FileText,
  rubric_preflight: ClipboardCheck,
  employer_share_kit: Share2,
};

export function GrandSlamOfferSection() {
  const [selectedBonusId, setSelectedBonusId] = useState<ValueStackBonus['id']>('readme_template');
  const [copiedBonusId, setCopiedBonusId] = useState<string | null>(null);
  const cohortWindow = useActiveCohortWindow();

  const activeBonus =
    VALUE_STACK_BONUSES.find((b) => b.id === selectedBonusId) ?? VALUE_STACK_BONUSES[0];

  const handleCopyPreview = async (bonus: ValueStackBonus) => {
    try {
      await navigator.clipboard.writeText(bonus.previewSnippet);
      setCopiedBonusId(bonus.id);
      window.setTimeout(() => {
        setCopiedBonusId((cur) => (cur === bonus.id ? null : cur));
      }, 2000);
    } catch {
      // Clipboard fallback skipped silently when browser permissions block access
    }
  };

  return (
    <section
      id="grand-slam-offer"
      data-testid="grand-slam-offer-section"
      className="py-20 bg-[#F8FAFC] border-t border-slate-200"
    >
      <div className="max-w-[1200px] mx-auto px-6 space-y-12">
        {/* Section Header + Honest Cohort Urgency */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                Grand Slam Capstone Stack
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
                Everything you need to ship a verified portfolio—without the blank-page stall.
              </h2>
              <p className="mt-3 text-base text-[#475569] leading-relaxed">
                Designed around the Value Equation: maximize your shipped portfolio outcome and
                grading certainty while cutting setup delay and guesswork to zero.
              </p>
            </div>

            <div
              data-testid="offer-calm-confidence-card"
              className="rounded-2xl bg-white border border-slate-200 px-5 py-4 shadow-xs max-w-md"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#0056D2]">
                <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                <span>{cohortWindow.urgencySummary}</span>
              </div>
              <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                {cohortWindow.scarcityNote}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* JOLT Guided 3-Question Track & Plan Recommender */}
        <JoltPlanRecommender mode="home" />

        {/* 4-Lever Value Equation Matrix */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VALUE_EQUATION_LEVERS.map((lever) => (
            <div
              key={lever.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                  {lever.label} · {lever.formulaPosition}
                </p>
                <h3 className="mt-1.5 text-base font-extrabold text-[#0F172A] leading-snug">
                  {lever.headline}
                </h3>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{lever.detail}</p>
            </div>
          ))}
        </div>

        {/* Price Reference Anchor & Price Placebo Credential Rigor Bar */}
        <div
          data-testid="offer-price-reference-rigor"
          className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0056D2]">
                Price Reference &amp; Institutional Credential Standard
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold text-[#0F172A] tracking-[-0.02em]">
                Bootcamp-grade rubric rigor at{' '}
                <span className="text-[#0056D2]">
                  <RollingNumber
                    value={PRICE_REFERENCE_ANCHORS.savingsVsStandalonePct}
                    suffix="% below"
                    duration={0.45}
                  />
                </span>{' '}
                standalone bundle pricing
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
                {BECAUSE_RATIONALES.annualInterval}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 tabular-nums">
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">Bootcamp Anchor</p>
                <p className="mt-0.5 text-lg font-bold text-[#94A3B8] line-through">
                  ${PRICE_REFERENCE_ANCHORS.bootcampBenchmarkUsd.toLocaleString('en-US')}+
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">14 Standalone Courses</p>
                <p className="mt-0.5 text-lg font-bold text-[#94A3B8] line-through">
                  ${PRICE_REFERENCE_ANCHORS.standaloneBundleUsd.toLocaleString('en-US')}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#0056D2]">Apex Plus Annual</p>
                <p className="mt-0.5 text-xl font-extrabold text-[#0F172A]">
                  $299<span className="text-xs font-medium text-[#64748B]">/yr</span>
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {CREDENTIAL_RIGOR_PILLARS.map((pillar) => (
              <div key={pillar.id} className="space-y-1.5">
                <p className="text-xs sm:text-sm font-extrabold text-[#0F172A] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                  <span>{pillar.title}</span>
                </p>
                <p className="text-xs text-[#475569] leading-relaxed pl-6">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Value Stack + Live Bonus Preview + Guarantee */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 Cols: Core System + Selectable 3-Bonus Stack */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                    Included With Apex Plus · 7-Day Free Trial
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-[#0F172A]">
                    3 Portfolio Accelerators Included Free
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] font-semibold text-[#64748B]">Standalone Value</p>
                  <p className="text-lg font-extrabold text-[#0056D2] tabular-nums">
                    ${TOTAL_BONUS_STACK_VALUE_USD} Included
                  </p>
                </div>
              </div>

              <div className="space-y-2.5" role="tablist" aria-label="Inspect included bonus kits">
                {VALUE_STACK_BONUSES.map((bonus) => {
                  const Icon = BONUS_ICON_MAP[bonus.id];
                  const isActive = bonus.id === activeBonus.id;
                  return (
                    <button
                      key={bonus.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedBonusId(bonus.id)}
                      className={`tactile-press w-full text-left rounded-xl border p-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        isActive
                          ? 'bg-[#EFF6FF] border-[#0056D2]'
                          : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-[#0056D2] text-white'
                              : 'bg-white border border-slate-200 text-[#0056D2]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#0056D2]">
                            <span className="font-mono tabular-nums">BONUS {bonus.number}</span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span>{bonus.deliverableFormat}</span>
                          </div>
                          <p className="mt-0.5 text-sm font-extrabold text-[#0F172A]">
                            {bonus.title}
                          </p>
                          <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                            {bonus.subtitle}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-extrabold text-[#0F172A] tabular-nums whitespace-nowrap shrink-0">
                        ${bonus.standaloneValueUsd} value
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Conditional 30-Day Capstone Ship Guarantee Card */}
            <div
              data-testid="capstone-ship-guarantee-card"
              className="rounded-2xl bg-white border-2 border-[#F2A900]/70 p-6 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#0F172A]">
                  <ShieldCheck className="w-5 h-5 text-[#F2A900] shrink-0" />
                  <span>{CAPSTONE_SHIP_GUARANTEE.badgeLabel}</span>
                </div>
                <span className="text-xs font-bold text-[#0056D2]">100% Risk Reversal</span>
              </div>

              <h3 className="text-lg font-extrabold text-[#0F172A]">
                {CAPSTONE_SHIP_GUARANTEE.headline}
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {CAPSTONE_SHIP_GUARANTEE.shortPromise}
              </p>

              <ul className="pt-1 space-y-2 text-xs text-[#334155]">
                {CAPSTONE_SHIP_GUARANTEE.conditions.map((cond) => (
                  <li key={cond} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                    <span>{cond}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] font-medium text-[#64748B] pt-1">
                {BECAUSE_RATIONALES.guaranteeNote}
              </p>
            </div>
          </div>

          {/* Right 6 Cols: Live Bonus Template Inspector + Primary CTA */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-[0_14px_38px_rgba(15,23,42,0.06)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#0056D2]">
                  Live Kit Preview · Bonus {activeBonus.number}
                </p>
                <h3 className="mt-0.5 text-base font-extrabold text-[#0F172A] truncate">
                  {activeBonus.previewTitle}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyPreview(activeBonus)}
                  className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-slate-200 bg-[#F8FAFC] hover:border-[#0056D2] text-xs font-bold text-[#0F172A] whitespace-nowrap cursor-pointer"
                >
                  {copiedBonusId === activeBonus.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#0056D2]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadMarkdownFile(activeBonus.previewTitle, activeBonus.previewSnippet)
                  }
                  className="tactile-press inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-slate-200 bg-[#F8FAFC] hover:border-[#0056D2] text-xs font-bold text-[#0F172A] whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#0056D2]" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {activeBonus.description}
            </p>

            <pre className="rounded-xl bg-[#0F172A] text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {activeBonus.previewSnippet}
            </pre>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <Link
                href="/courses"
                data-testid="offer-try-lesson-free"
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-sm font-bold whitespace-nowrap shadow-[0_8px_22px_rgba(0,86,210,0.22)]"
              >
                <Play className="w-4 h-4 fill-[#F2A900] text-[#F2A900]" />
                <span>Try Lesson 1 Free Now</span>
              </Link>

              <Link
                href="/pricing#plan-spotlight"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-bold text-[#0056D2] hover:underline whitespace-nowrap"
              >
                <span>Start 7-Day Apex Plus Trial</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* JOLT Interactive Hesitation Check-In & Risk Reversal */}
        <JoltHesitationCheckIn variant="panel" />
      </div>
    </section>
  );
}
