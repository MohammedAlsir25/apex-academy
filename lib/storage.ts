'use client';

import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import type { QaEntry } from './module-study-data';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from './email-templates';
import type { BillingCurrency, EntitlementGrant, PlanSkuId } from './pricing';
import { getAnonymousSessionId } from './analytics';

export interface LearnerProfile {
  name: string;
  headline: string;
  email: string;
  userId: string | null;
  provider?: string | null;
  notificationPreferences?: NotificationPreferences;
}

export interface ModuleNote {
  id: string;
  timestampLabel: string;
  text: string;
  createdAt: string;
}

export interface ModuleProgressRecord {
  completed: boolean;
  completedAt: string | null;
  codeDraft?: string;
  scratchpadCode?: string;
  deliverableValues?: Record<string, string>;
  quizPassed?: boolean;
  revealedHintCount?: number;
  notes?: ModuleNote[];
  rubricSubmission?: {
    capstoneTitle: string;
    capstoneSummary: string;
    artifactUrl: string;
    artefactText?: string;
    score: number;
    breakdown: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
  };
}

export interface EnrollmentRecord {
  courseId: string;
  enrolledAt: string;
  currentModuleIndex: number;
  modules: Record<string, ModuleProgressRecord>;
}

export interface CertificateRecord {
  courseId: string;
  courseTitle: string;
  track: string;
  verificationCode: string;
  learnerName: string;
  capstoneTitle: string;
  capstoneSummary: string;
  artifactUrl: string;
  artefactText?: string;
  rubricScore: number;
  rubricBreakdown: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
  skillsVerified?: string[];
  instructorName?: string;
  instructorRole?: string;
  instructorOrg?: string;
  issuedAt: string;
}

export interface StudyStreak {
  currentStreak: number;
  lastActiveDate: string | null;
}

export interface AcademyState {
  curriculumVersion?: number;
  profile: LearnerProfile;
  studyStreak: StudyStreak;
  enrollments: Record<string, EnrollmentRecord>;
  certificates: Record<string, CertificateRecord>;
  qaPosts: Record<string, QaEntry[]>;
  bookmarkedCourseIds?: string[];
  entitlements?: EntitlementGrant[];
}

const STORAGE_PREFIX = 'apex_academy_state_v2_';
const LEGACY_STORAGE_KEY = 'apex_academy_state_v1';
const LOCAL_PREVIEW_SESSION_KEY = 'apex_preview_session_v1';
const LOCAL_PREVIEW_USERS_KEY = 'apex_preview_users_v1';
const GUEST_BOOKMARKS_KEY = 'apex_guest_bookmarks_v1';
const GUEST_PREVIEW_PROGRESS_KEY = 'apex_guest_preview_progress_v1';
export const CURRENT_CURRICULUM_VERSION = 2;

export function loadGuestBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveGuestBookmarks(courseIds: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(courseIds));
    window.localStorage.setItem(GUEST_BOOKMARKS_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Guest Lesson 1 preview progress (APEX-12). Stored only in this browser's
 * localStorage, keyed by course, until the visitor creates a free account —
 * at which point the saved record is merged into their enrollment and the
 * guest copy is cleared. Copy shown to guests must say exactly this.
 */
function readGuestPreviewProgressMap(): Record<string, EnrollmentRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(GUEST_PREVIEW_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<EnrollmentRecord>>;
    if (!parsed || typeof parsed !== 'object') return {};
    const map: Record<string, EnrollmentRecord> = {};
    for (const [courseId, record] of Object.entries(parsed)) {
      if (!record || typeof record !== 'object') continue;
      map[courseId] = {
        courseId,
        enrolledAt:
          typeof record.enrolledAt === 'string'
            ? record.enrolledAt
            : new Date().toISOString(),
        currentModuleIndex:
          typeof record.currentModuleIndex === 'number'
            ? Math.max(0, Math.floor(record.currentModuleIndex))
            : 0,
        modules:
          record.modules && typeof record.modules === 'object' ? record.modules : {},
      };
    }
    return map;
  } catch {
    return {};
  }
}

export function loadGuestPreviewProgress(courseId: string): EnrollmentRecord | null {
  return readGuestPreviewProgressMap()[courseId] ?? null;
}

export function saveGuestPreviewProgress(enrollment: EnrollmentRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const map = readGuestPreviewProgressMap();
    map[enrollment.courseId] = enrollment;
    window.localStorage.setItem(GUEST_PREVIEW_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGuestPreviewProgress(courseId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const map = readGuestPreviewProgressMap();
    if (!(courseId in map)) return;
    delete map[courseId];
    window.localStorage.setItem(GUEST_PREVIEW_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export interface LocalPreviewSession {
  userId: string;
  email: string;
  name: string;
  createdAt: string;
}

export function getLocalPreviewSession(): LocalPreviewSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalPreviewSession>;
    if (!parsed.userId || !parsed.email) return null;
    return {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name || parsed.email.split('@')[0] || 'Learner',
      createdAt: parsed.createdAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveLocalPreviewSession(session: LocalPreviewSession): void {
  if (typeof window === 'undefined') return;
  try {
    const usersRaw = window.localStorage.getItem(LOCAL_PREVIEW_USERS_KEY);
    const users = usersRaw ? (JSON.parse(usersRaw) as Record<string, LocalPreviewSession>) : {};
    users[session.email.trim().toLowerCase()] = session;
    window.localStorage.setItem(LOCAL_PREVIEW_USERS_KEY, JSON.stringify(users));
    window.localStorage.setItem(LOCAL_PREVIEW_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function createLocalPreviewSession(params: {
  name: string;
  email: string;
}): LocalPreviewSession {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName = params.name.trim().slice(0, 120) || 'Learner';
  const slug = cleanEmail.replace(/[^a-z0-9]/g, '_').slice(0, 32);
  const session: LocalPreviewSession = {
    userId: `preview_${slug}_${Date.now().toString(36)}`,
    email: cleanEmail,
    name: cleanName,
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const usersRaw = window.localStorage.getItem(LOCAL_PREVIEW_USERS_KEY);
      const users = usersRaw ? (JSON.parse(usersRaw) as Record<string, LocalPreviewSession>) : {};
      const existing = users[cleanEmail];
      const activeSession = existing
        ? { ...existing, name: cleanName }
        : session;
      users[cleanEmail] = activeSession;
      window.localStorage.setItem(LOCAL_PREVIEW_USERS_KEY, JSON.stringify(users));
      window.localStorage.setItem(LOCAL_PREVIEW_SESSION_KEY, JSON.stringify(activeSession));
      return activeSession;
    } catch {
      // Ignore quota errors
    }
  }
  return session;
}

export function signInLocalPreviewSession(email: string): LocalPreviewSession | null {
  if (typeof window === 'undefined') return null;
  const cleanEmail = email.trim().toLowerCase();
  try {
    const usersRaw = window.localStorage.getItem(LOCAL_PREVIEW_USERS_KEY);
    const users = usersRaw ? (JSON.parse(usersRaw) as Record<string, LocalPreviewSession>) : {};
    const existing = users[cleanEmail];
    if (!existing) return null;
    window.localStorage.setItem(LOCAL_PREVIEW_SESSION_KEY, JSON.stringify(existing));
    return existing;
  } catch {
    return null;
  }
}

export function clearLocalPreviewSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_PREVIEW_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const DEFAULT_STATE: AcademyState = {
  curriculumVersion: CURRENT_CURRICULUM_VERSION,
  profile: {
    name: 'Guest Learner',
    headline: 'Aspiring Capstone Builder',
    email: '',
    userId: null,
    provider: null,
    notificationPreferences: DEFAULT_NOTIFICATION_PREFERENCES,
  },
  studyStreak: {
    currentStreak: 1,
    lastActiveDate: null,
  },
  enrollments: {},
  certificates: {},
  qaPosts: {},
  bookmarkedCourseIds: [],
  entitlements: [],
};

function getUserStorageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

export function computeNextStudyStreak(prev: StudyStreak): StudyStreak {
  const today = new Date().toISOString().slice(0, 10);
  if (prev.lastActiveDate === today) {
    return prev;
  }
  if (!prev.lastActiveDate) {
    return { currentStreak: Math.max(1, prev.currentStreak), lastActiveDate: today };
  }
  const prevDate = new Date(`${prev.lastActiveDate}T00:00:00Z`).getTime();
  const currDate = new Date(`${today}T00:00:00Z`).getTime();
  const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { currentStreak: prev.currentStreak + 1, lastActiveDate: today };
  }
  return { currentStreak: 1, lastActiveDate: today };
}

function migrateLegacyEnrollments(
  enrollments: Record<string, EnrollmentRecord>,
  storedVersion?: number
): Record<string, EnrollmentRecord> {
  if (storedVersion === CURRENT_CURRICULUM_VERSION) {
    return enrollments;
  }
  const migrated: Record<string, EnrollmentRecord> = {};
  for (const [courseId, enr] of Object.entries(enrollments)) {
    migrated[courseId] = {
      courseId: enr.courseId || courseId,
      enrolledAt: enr.enrolledAt || new Date().toISOString(),
      currentModuleIndex: 0,
      modules: {},
    };
  }
  return migrated;
}

/**
 * Loads cached workspace drafts strictly scoped to the authenticated userId.
 * Never loads shared guest data when userId is null.
 */
export function loadLocalState(userId: string | null = null): AcademyState {
  if (typeof window === 'undefined' || !userId) return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(getUserStorageKey(userId));
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AcademyState>;
    const migratedEnrollments = migrateLegacyEnrollments(
      parsed.enrollments ?? {},
      parsed.curriculumVersion
    );
    const nextState: AcademyState = {
      curriculumVersion: CURRENT_CURRICULUM_VERSION,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile ?? {}),
        userId,
      },
      studyStreak: { ...DEFAULT_STATE.studyStreak, ...(parsed.studyStreak ?? {}) },
      enrollments: migratedEnrollments,
      certificates: parsed.certificates ?? {},
      qaPosts: parsed.qaPosts ?? {},
      bookmarkedCourseIds: Array.isArray(parsed.bookmarkedCourseIds)
        ? parsed.bookmarkedCourseIds.filter((id): id is string => typeof id === 'string')
        : [],
      entitlements: Array.isArray(parsed.entitlements) ? parsed.entitlements : [],
    };
    if (parsed.curriculumVersion !== CURRENT_CURRICULUM_VERSION) {
      saveLocalState(nextState);
    }
    return nextState;
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveLocalState(state: AcademyState): void {
  if (typeof window === 'undefined') return;
  const userId = state.profile.userId;
  if (!userId) return;
  try {
    window.localStorage.setItem(
      getUserStorageKey(userId),
      JSON.stringify({
        ...state,
        curriculumVersion: CURRENT_CURRICULUM_VERSION,
      })
    );
  } catch {
    // Ignore storage quota issues safely
  }
}

export function clearUserLocalCache(userId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    clearLocalPreviewSession();
    if (userId) {
      window.localStorage.removeItem(getUserStorageKey(userId));
    }
  } catch {
    // Ignore storage access errors
  }
}

function resolveUserDisplayName(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
}): string {
  const meta = user.user_metadata ?? {};
  const candidate =
    meta.full_name ?? meta.name ?? meta.user_name ?? meta.preferred_username;
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim().slice(0, 120);
  }
  if (user.email) {
    return user.email.split('@')[0].slice(0, 120);
  }
  return 'Learner';
}

async function resolveFallbackSession(): Promise<LocalPreviewSession | null> {
  const local = getLocalPreviewSession();
  if (typeof window === 'undefined') return local;
  try {
    const res = await fetch('/api/auth/fallback', {
      method: 'GET',
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: LocalPreviewSession | null;
      };
      if (data.authenticated && data.user?.userId) {
        saveLocalPreviewSession(data.user);
        return data.user;
      }
    }
  } catch {
    // Offline fallback to cached local display session
  }
  return local;
}

function buildFallbackHydratedState(session: LocalPreviewSession): AcademyState {
  const guestBookmarks = loadGuestBookmarks();
  const cached = loadLocalState(session.userId);
  const hydrated: AcademyState = {
    ...cached,
    bookmarkedCourseIds: Array.from(
      new Set([...(cached.bookmarkedCourseIds ?? []), ...guestBookmarks])
    ),
    profile: {
      ...cached.profile,
      userId: session.userId,
      email: session.email,
      name: cached.profile.userId ? cached.profile.name : session.name,
      provider: 'preview',
    },
  };
  saveLocalState(hydrated);
  return hydrated;
}

export async function syncStateFromSupabase(): Promise<AcademyState> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) {
    const fallbackSession = await resolveFallbackSession();
    if (!fallbackSession) {
      return { ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() };
    }
    return buildFallbackHydratedState(fallbackSession);
  }

  try {
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    const user = userData?.user;
    if (userErr || !user) {
      const fallbackSession = await resolveFallbackSession();
      if (fallbackSession) {
        return buildFallbackHydratedState(fallbackSession);
      }
      return { ...DEFAULT_STATE, bookmarkedCourseIds: loadGuestBookmarks() };
    }

    const userScopedCache = loadLocalState(user.id);

    const [{ data: profileRow }, { data: enrollmentRows }, { data: milestoneRows }, { data: certRows }] =
      await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('enrollments').select('*').eq('user_id', user.id),
        supabase.from('milestone_progress').select('*').eq('user_id', user.id),
        supabase.from('capstone_certificates').select('*').eq('user_id', user.id),
      ]);

    const nextEnrollments: Record<string, EnrollmentRecord> = {
      ...userScopedCache.enrollments,
    };

    for (const row of enrollmentRows ?? []) {
      const existing = nextEnrollments[row.course_id];
      const hasV2Milestones = (milestoneRows ?? []).some(
        (mRow) =>
          mRow.course_id === row.course_id &&
          (mRow.artifact_payload as { curriculumVersion?: number } | null)?.curriculumVersion ===
            CURRENT_CURRICULUM_VERSION
      );
      nextEnrollments[row.course_id] = {
        courseId: row.course_id,
        enrolledAt: row.enrolled_at,
        currentModuleIndex: hasV2Milestones
          ? (row.current_module_index ?? 0)
          : (existing?.currentModuleIndex ?? 0),
        modules: existing?.modules ?? {},
      };
    }

    for (const mRow of milestoneRows ?? []) {
      const payload = (mRow.artifact_payload ?? {}) as Partial<ModuleProgressRecord> & {
        curriculumVersion?: number;
      };
      if (payload.curriculumVersion !== CURRENT_CURRICULUM_VERSION) {
        continue;
      }
      if (!nextEnrollments[mRow.course_id]) {
        nextEnrollments[mRow.course_id] = {
          courseId: mRow.course_id,
          enrolledAt: new Date().toISOString(),
          currentModuleIndex: 0,
          modules: {},
        };
      }
      nextEnrollments[mRow.course_id].modules[mRow.module_id] = {
        completed: Boolean(mRow.completed),
        completedAt: mRow.completed_at ?? null,
        codeDraft: payload.codeDraft,
        scratchpadCode:
          payload.scratchpadCode ??
          nextEnrollments[mRow.course_id]?.modules[mRow.module_id]?.scratchpadCode,
        deliverableValues: payload.deliverableValues,
        quizPassed: payload.quizPassed,
        revealedHintCount: payload.revealedHintCount,
        notes: payload.notes,
        rubricSubmission: payload.rubricSubmission,
      };
    }

    const nextCerts: Record<string, CertificateRecord> = {
      ...userScopedCache.certificates,
    };
    for (const cRow of certRows ?? []) {
      nextCerts[cRow.course_id] = {
        courseId: cRow.course_id,
        courseTitle: cRow.course_title ?? cRow.capstone_title,
        track: cRow.track ?? 'Apex Academy Track',
        verificationCode: cRow.verification_code,
        learnerName: cRow.learner_name,
        capstoneTitle: cRow.capstone_title,
        capstoneSummary: cRow.capstone_summary,
        artifactUrl: cRow.artifact_url ?? '',
        rubricScore: cRow.rubric_score,
        rubricBreakdown: Array.isArray(cRow.rubric_breakdown) ? cRow.rubric_breakdown : [],
        skillsVerified: Array.isArray(cRow.skills_verified) ? cRow.skills_verified : [],
        instructorName: cRow.instructor_name ?? undefined,
        instructorRole: cRow.instructor_role ?? undefined,
        instructorOrg: cRow.instructor_org ?? undefined,
        issuedAt: cRow.issued_at,
      };
    }

    const fallbackName = resolveUserDisplayName(user);
    const provider =
      typeof user.app_metadata?.provider === 'string'
        ? user.app_metadata.provider
        : 'email';

    const merged: AcademyState = {
      curriculumVersion: CURRENT_CURRICULUM_VERSION,
      profile: {
        name: profileRow?.full_name || fallbackName,
        headline: profileRow?.headline || 'Capstone Builder',
        email: user.email || '',
        userId: user.id,
        provider,
        notificationPreferences: {
          ...DEFAULT_NOTIFICATION_PREFERENCES,
          ...((profileRow?.notification_preferences as Partial<NotificationPreferences> | null) ??
            {}),
        },
      },
      studyStreak: {
        currentStreak: profileRow?.study_streak ?? userScopedCache.studyStreak.currentStreak,
        lastActiveDate: profileRow?.last_active_date ?? userScopedCache.studyStreak.lastActiveDate,
      },
      enrollments: nextEnrollments,
      certificates: nextCerts,
      qaPosts: userScopedCache.qaPosts,
      bookmarkedCourseIds: Array.from(
        new Set([...(userScopedCache.bookmarkedCourseIds ?? []), ...loadGuestBookmarks()])
      ),
    };

    saveLocalState(merged);
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

export async function persistProfileToSupabase(profile: LearnerProfile): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !profile.userId) return;
  try {
    const { data } = await supabase.auth.getUser();
    if (!data.user || data.user.id !== profile.userId) return;
    await supabase.from('profiles').upsert(
      {
        id: data.user.id,
        full_name: profile.name.trim().slice(0, 120) || 'Learner',
        headline: profile.headline.trim().slice(0, 160) || 'Capstone Builder',
        notification_preferences:
          profile.notificationPreferences ?? DEFAULT_NOTIFICATION_PREFERENCES,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch {
    // Local user-scoped draft remains intact
  }
}

export async function persistEnrollmentToSupabase(
  courseId: string,
  currentModuleIndex: number
): Promise<{ conflict?: boolean }> {
  if (!isSupabaseConfigured) return {};
  try {
    const res = await fetch('/api/learner/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, currentModuleIndex }),
    });
    if (res.status === 409) {
      return { conflict: true };
    }
    return {};
  } catch {
    // Local continuity remains preserved when offline
    return {};
  }
}

export async function persistMilestoneToSupabase(
  courseId: string,
  moduleId: string,
  record: ModuleProgressRecord
): Promise<{ conflict?: boolean }> {
  if (!isSupabaseConfigured) return {};
  try {
    const res = await fetch('/api/learner/milestones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, moduleId, record }),
    });
    if (res.status === 409) {
      return { conflict: true };
    }
    return {};
  } catch {
    // Local continuity remains preserved when offline
    return {};
  }
}

export async function persistCertificateToSupabase(
  cert: CertificateRecord
): Promise<CertificateRecord | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const res = await fetch('/api/learner/certificates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: cert.courseId,
        learnerName: cert.learnerName,
        capstoneTitle: cert.capstoneTitle,
        capstoneSummary: cert.capstoneSummary,
        artifactUrl: cert.artifactUrl,
        artefactText: cert.artefactText ?? '',
        rubricBreakdown: cert.rubricBreakdown,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { certificate?: CertificateRecord };
    return data.certificate ?? null;
  } catch {
    // Local continuity remains preserved
    return null;
  }
}

export async function fetchUserEntitlements(
  userId?: string | null
): Promise<EntitlementGrant[]> {
  try {
    const query = userId?.startsWith('preview_')
      ? `?previewUserId=${encodeURIComponent(userId)}`
      : '';
    const res = await fetch(`/api/billing/entitlements${query}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { entitlements?: EntitlementGrant[] };
    return Array.isArray(data.entitlements) ? data.entitlements : [];
  } catch {
    return [];
  }
}

export async function initiateZiinaCheckout(params: {
  skuId: PlanSkuId;
  currency: BillingCurrency;
  courseId?: string;
  trackId?: string;
  previewUserId?: string | null;
}): Promise<{
  ok: boolean;
  checkoutUrl?: string;
  mode?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/billing/ziina/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Anonymous session id links checkout_start to the visit funnel;
      // it is random per browser and carries no identity.
      body: JSON.stringify({ ...params, analyticsSessionId: getAnonymousSessionId() }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      checkoutUrl?: string;
      mode?: string;
      error?: string;
    };
    if (!res.ok || !data.checkoutUrl) {
      return { ok: false, error: data.error || 'Unable to start Ziina Checkout.' };
    }
    return { ok: true, checkoutUrl: data.checkoutUrl, mode: data.mode };
  } catch {
    return { ok: false, error: 'Network error while connecting to Ziina Checkout.' };
  }
}

export async function verifyZiinaOrder(params: {
  paymentIntentId: string;
  previewUserId?: string | null;
}): Promise<{
  ok: boolean;
  status?: string;
  entitlement?: EntitlementGrant;
  sandboxPreview?: boolean;
  error?: string;
}> {
  try {
    const res = await fetch('/api/billing/ziina/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      status?: string;
      entitlement?: EntitlementGrant;
      sandboxPreview?: boolean;
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error || 'Verification failed.' };
    }
    return {
      ok: Boolean(data.ok),
      status: data.status,
      entitlement: data.entitlement,
      sandboxPreview: data.sandboxPreview,
    };
  } catch {
    return { ok: false, error: 'Unable to reach verification server.' };
  }
}

export async function activateSevenDayTrial(params?: {
  previewUserId?: string | null;
}): Promise<{
  ok: boolean;
  alreadyClaimed?: boolean;
  entitlement?: EntitlementGrant;
  error?: string;
}> {
  try {
    const res = await fetch('/api/billing/trial', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        previewUserId: params?.previewUserId ?? null,
        analyticsSessionId: getAnonymousSessionId(),
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      alreadyClaimed?: boolean;
      entitlement?: EntitlementGrant;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.entitlement) {
      return { ok: false, error: data.error || 'Unable to start 7-day Apex Plus trial.' };
    }
    return {
      ok: true,
      alreadyClaimed: Boolean(data.alreadyClaimed),
      entitlement: data.entitlement,
    };
  } catch {
    return { ok: false, error: 'Network error while activating 7-day Apex Plus trial.' };
  }
}


