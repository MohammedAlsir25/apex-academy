'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bell,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import {
  LEARNER_RANK_TIERS,
  getLearnerRankSummary,
  type LearnerRankId,
} from '@/lib/learner-rank';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from '@/lib/email-templates';
import type { LearnerProfile } from '@/lib/storage';
import {
  FluidSheet,
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
  useSafeReducedMotion,
} from './FluidPrimitives';

interface AccountModalProps {
  profile: LearnerProfile;
  certificateCount?: number;
  enrolledCount?: number;
  onUpdateProfile: (profile: LearnerProfile) => void;
  onClose: () => void;
  onSignedOut: () => void;
  onViewCertificates?: () => void;
  onExploreCatalog?: () => void;
}

const PROVIDER_LABELS: Record<string, string> = {
  google: 'Google Account',
  github: 'GitHub Account',
  email: 'Email & Password',
};

export function AccountModal({
  profile,
  certificateCount = 0,
  enrolledCount = 0,
  onUpdateProfile,
  onClose,
  onSignedOut,
  onViewCertificates,
  onExploreCatalog,
}: AccountModalProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const [name, setName] = useState(profile.name);
  const [headline, setHeadline] = useState(profile.headline);
  const [prefs, setPrefs] = useState<NotificationPreferences>(
    profile.notificationPreferences ?? DEFAULT_NOTIFICATION_PREFERENCES
  );
  const [inspectedTierId, setInspectedTierId] = useState<LearnerRankId | null>(null);
  const [savingPref, setSavingPref] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const isAuthenticated = Boolean(profile.userId);
  const providerLabel = PROVIDER_LABELS[profile.provider ?? 'email'] ?? 'Verified Account';
  const rankSummary = getLearnerRankSummary(certificateCount, COURSE_CATALOG.length);
  const inspectedTier =
    (inspectedTierId
      ? LEARNER_RANK_TIERS.find((tier) => tier.id === inspectedTierId)
      : null) ?? rankSummary.currentTier;
  const isInspectedUnlocked = rankSummary.certificateCount >= inspectedTier.minCertificates;
  const isInspectedCurrent = inspectedTier.id === rankSummary.currentTier.id;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanHeadline = headline.trim();
    if (cleanName.length < 2) {
      setErrorMessage('Full name must be at least 2 characters.');
      return;
    }
    onUpdateProfile({
      ...profile,
      name: cleanName.slice(0, 120),
      headline: cleanHeadline.slice(0, 160) || 'Project Builder',
      notificationPreferences: prefs,
    });
    setStatusMessage('Learner profile updated and synced to your account.');
    setErrorMessage(null);
  };

  const handleTogglePreference = async (key: keyof NotificationPreferences) => {
    const nextPrefs: NotificationPreferences = {
      ...prefs,
      [key]: !prefs[key],
    };
    setPrefs(nextPrefs);
    setSavingPref(true);
    setErrorMessage(null);

    onUpdateProfile({
      ...profile,
      notificationPreferences: nextPrefs,
    });

    try {
      const res = await fetch('/api/notifications/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextPrefs),
      });
      if (res.ok) {
        setStatusMessage('Email notification preferences saved.');
      } else {
        setStatusMessage('Notification preferences saved for this session.');
      }
    } catch {
      setStatusMessage('Notification preferences saved locally.');
    } finally {
      setSavingPref(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setErrorMessage(null);
    try {
      const supabase = getSupabaseClient();
      if (supabase && isSupabaseConfigured) {
        await supabase.auth.signOut().catch(() => undefined);
      }
      await fetch('/api/auth/fallback', {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      }).catch(() => undefined);
      onSignedOut();
      onClose();
    } catch {
      setErrorMessage('Could not complete sign out cleanly. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <FluidSheet
      onClose={onClose}
      ariaLabelledBy="account-modal-title"
      maxWidthClass="max-w-xl"
      transformOrigin="top right"
    >
      <div className="px-6 pb-5 pt-2 flex items-center justify-between border-b border-slate-200 bg-[#F8FAFC]">
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-[#0056D2]" />
          <h2 id="account-modal-title" className="text-lg font-extrabold tracking-tight text-[#0F172A]">
            Learner Account &amp; Notifications
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="tactile-press p-1.5 rounded-full bg-slate-200/70 hover:bg-slate-200 text-[#0F172A] cursor-pointer"
          aria-label="Close account modal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div data-sheet-body className="bg-white text-[#0F172A] p-6 space-y-6 max-h-[78vh] overflow-y-auto">
        {!isAuthenticated ? (
          <div className="space-y-4">
            <p className="text-sm text-[#475569] leading-relaxed">
              Sign in or create a free account with Google, GitHub, or Email to enroll in
              courses, save code drafts, and earn verified credentials.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signin"
                onClick={onClose}
                className="tactile-press px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={onClose}
                className="tactile-press px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-bold"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Connected Identity Overview */}
            <div className="rounded-2xl bg-[#00205B]/[0.04] border border-[#00205B]/15 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#003087] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                  <span>{providerLabel}</span>
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#00205B] truncate">
                  {profile.email || profile.name}
                </p>
              </div>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="tactile-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00205B] shrink-0 disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
              </button>
            </div>

            {/* Learner Rank Progress Tiers */}
            <section
              aria-labelledby="learner-rank-heading"
              data-testid="learner-rank-section"
              className="rounded-2xl bg-[#00205B]/[0.03] border border-[#00205B]/15 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#003087]">Learner Rank</p>
                  <div className="mt-1 flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#F2A900] shrink-0" />
                    <h3
                      id="learner-rank-heading"
                      data-testid="learner-rank-current"
                      className="text-xl font-extrabold tracking-tight text-[#00205B]"
                    >
                      {rankSummary.currentTier.name}
                    </h3>
                  </div>
                </div>

                <p className="text-xs font-semibold text-[#00205B]/75 tabular-nums whitespace-nowrap shrink-0">
                  Tier <RollingNumber value={rankSummary.currentTier.tierNumber} duration={0.4} /> of{' '}
                  {LEARNER_RANK_TIERS.length} ·{' '}
                  <RollingNumber value={rankSummary.certificateCount} duration={0.45} /> /{' '}
                  {rankSummary.totalCourses} Certified
                </p>
              </div>

              {/* Next Tier Progress Bar */}
              <div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#00205B]">
                    {rankSummary.nextTier
                      ? `Next Tier: ${rankSummary.nextTier.name}`
                      : 'Top Tier Reached'}
                  </span>
                  <span className="font-bold text-[#003087] tabular-nums">
                    {rankSummary.nextTier ? (
                      <>
                        <RollingNumber value={rankSummary.certificateCount} duration={0.45} /> /{' '}
                        {rankSummary.nextTier.minCertificates} certificates
                      </>
                    ) : (
                      <>
                        <RollingNumber value={rankSummary.certificateCount} duration={0.45} /> /{' '}
                        {rankSummary.totalCourses} courses
                      </>
                    )}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Learner rank progress"
                  aria-valuenow={Math.round(rankSummary.progressRatio * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-2.5 w-full rounded-full bg-[#00205B]/10 overflow-hidden"
                >
                  <motion.div
                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: rankSummary.progressRatio }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
                    }
                    className="h-full w-full origin-left rounded-full bg-[#F2A900]"
                  />
                </div>

                <p className="mt-2 text-xs text-[#00205B]/75 leading-relaxed">
                  {rankSummary.nextTier
                    ? `Complete ${rankSummary.certificatesToNext} more ${
                        rankSummary.certificatesToNext === 1 ? 'certificate' : 'certificates'
                      } to unlock ${rankSummary.nextTier.name}.${
                        enrolledCount > 0 && rankSummary.certificateCount === 0
                          ? ` You currently have ${enrolledCount} active ${
                              enrolledCount === 1 ? 'course' : 'courses'
                            } in progress.`
                          : ''
                      }`
                    : rankSummary.currentTier.milestoneNote}
                </p>
              </div>

              {/* Interactive Tier Ladder */}
              <div className="pt-3 border-t border-[#00205B]/10 space-y-3">
                <div
                  role="tablist"
                  aria-label="Learner rank tiers"
                  className="flex items-center gap-1 p-1 rounded-xl bg-[#00205B]/[0.06] overflow-x-auto no-scrollbar"
                >
                  {LEARNER_RANK_TIERS.map((tier) => {
                    const unlocked = rankSummary.certificateCount >= tier.minCertificates;
                    const selected = inspectedTier.id === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setInspectedTierId(tier.id)}
                        className={`relative min-h-[44px] px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 sm:flex-1 flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          selected
                            ? 'text-white'
                            : unlocked
                            ? 'text-[#00205B] hover:bg-white/75'
                            : 'text-[#00205B]/55 hover:bg-white/50'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="account-rank-tier-pill"
                            transition={SPRING_CRITICALLY_DAMPED}
                            className="absolute inset-0 rounded-lg bg-[#00205B] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{tier.name}</span>
                        {unlocked ? (
                          <CheckCircle2
                            className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                              selected ? 'text-[#F2A900]' : 'text-[#003087]'
                            }`}
                          />
                        ) : (
                          <Lock className="relative z-10 w-3 h-3 shrink-0 opacity-65" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#00205B]">
                      {inspectedTier.name} ·{' '}
                      {inspectedTier.minCertificates === 0
                        ? 'Starter Tier (0 certificates)'
                        : `${inspectedTier.minCertificates}+ certificates`}
                    </span>
                    <span
                      className={`font-semibold ${
                        isInspectedUnlocked ? 'text-[#003087]' : 'text-[#00205B]/60'
                      }`}
                    >
                      {isInspectedCurrent
                        ? 'Current Rank'
                        : isInspectedUnlocked
                        ? 'Unlocked'
                        : 'Locked'}
                    </span>
                  </div>
                  <p className="text-xs text-[#00205B]/75 leading-relaxed">
                    {inspectedTier.summary}
                  </p>
                </div>

                {rankSummary.certificateCount > 0 && onViewCertificates ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewCertificates();
                    }}
                    className="tactile-press inline-flex items-center gap-1.5 text-xs font-bold text-[#003087] hover:underline cursor-pointer"
                  >
                    <span>View verified certificates ({rankSummary.certificateCount})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : onExploreCatalog ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onExploreCatalog();
                    }}
                    className="tactile-press inline-flex items-center gap-1.5 text-xs font-bold text-[#003087] hover:underline cursor-pointer"
                  >
                    <span>Browse courses to earn certificates</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : null}
              </div>
            </section>

            {/* Learner Profile Form */}
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-bold text-[#00205B]">
                  Full Name (Printed on Verified Certificates)
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#00205B] focus:outline-none focus:border-[#003087] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-headline"
                  className="block text-xs font-bold text-[#00205B]"
                >
                  Portfolio Headline
                </label>
                <input
                  id="profile-headline"
                  type="text"
                  maxLength={160}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#00205B] focus:outline-none focus:border-[#003087] transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="squash-cta px-5 py-2.5 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold cursor-pointer"
                >
                  Save Profile
                </button>

                {profile.provider === 'email' && (
                  <Link
                    href="/reset-password"
                    onClick={onClose}
                    className="tactile-press inline-flex items-center gap-1.5 text-xs font-bold text-[#003087] hover:underline"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Update Password</span>
                  </Link>
                )}
              </div>
            </form>

            {/* Email Notification Preferences */}
            <div className="pt-5 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#003087]">
                  <Bell className="w-4 h-4 text-[#F2A900]" />
                  <span>Email Notifications</span>
                </div>
                {savingPref && (
                  <span className="text-[11px] font-medium text-[#00205B]/60">Saving...</span>
                )}
              </div>

              <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden">
                <label className="tactile-press flex items-center justify-between gap-4 p-3.5 bg-white hover:bg-slate-50 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#00205B]">
                      Course Completion &amp; Certificate Alerts
                    </p>
                    <p className="text-[11px] text-[#00205B]/65 mt-0.5">
                      Receive your verification ID and shareable link when a final project passes.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.completion}
                    onChange={() => void handleTogglePreference('completion')}
                    className="w-4 h-4 accent-[#00205B] cursor-pointer shrink-0"
                  />
                </label>

                <label className="tactile-press flex items-center justify-between gap-4 p-3.5 bg-white hover:bg-slate-50 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#00205B]">
                      Weekly Study Streak Reminders
                    </p>
                    <p className="text-[11px] text-[#00205B]/65 mt-0.5">
                      Weekly digest of your study streak and next unlocked lesson.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.weeklyStreak}
                    onChange={() => void handleTogglePreference('weeklyStreak')}
                    className="w-4 h-4 accent-[#00205B] cursor-pointer shrink-0"
                  />
                </label>

                <label className="tactile-press flex items-center justify-between gap-4 p-3.5 bg-white hover:bg-slate-50 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#00205B]">
                      Welcome &amp; Onboarding Guide
                    </p>
                    <p className="text-[11px] text-[#00205B]/65 mt-0.5">
                      Account activation checklist sent once after signing up.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.welcome}
                    onChange={() => void handleTogglePreference('welcome')}
                    className="w-4 h-4 accent-[#00205B] cursor-pointer shrink-0"
                  />
                </label>
              </div>
            </div>
          </>
        )}

        {statusMessage && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#003087]">
            <CheckCircle2 className="w-4 h-4 text-[#F2A900] shrink-0" />
            <span>{statusMessage}</span>
          </p>
        )}

        {errorMessage && (
          <p className="text-xs font-semibold text-red-600">{errorMessage}</p>
        )}
      </div>
    </FluidSheet>
  );
}
