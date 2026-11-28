import { createHash, randomBytes } from 'node:crypto';
import type { Page, Route } from '@playwright/test';
import { getCourseById } from '../../../lib/curriculum';
import { COURSE_SKILLS_VERIFIED } from '../../../lib/module-study-data';

export interface MockUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  createdAt: string;
}

export interface MockEnrollmentRow {
  user_id: string;
  course_id: string;
  enrolled_at: string;
  current_module_index: number;
  version: number;
}

export interface MockMilestoneRow {
  user_id: string;
  course_id: string;
  module_id: string;
  completed: boolean;
  completed_at: string | null;
  artifact_payload: Record<string, unknown>;
  version: number;
}

export interface MockCertificateRow {
  user_id: string;
  course_id: string;
  course_title: string;
  track: string;
  verification_code: string;
  learner_name: string;
  capstone_title: string;
  capstone_summary: string;
  artifact_url: string;
  rubric_score: number;
  rubric_breakdown: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
  skills_verified: string[];
  instructor_name: string;
  instructor_role: string;
  instructor_org: string;
  issued_at: string;
}

export interface E2EBackendStore {
  usersByEmail: Map<string, MockUser>;
  usersByToken: Map<string, MockUser>;
  profilesByUserId: Map<
    string,
    {
      id: string;
      full_name: string;
      headline: string;
      study_streak: number;
      last_active_date: string | null;
      notification_preferences: Record<string, boolean>;
    }
  >;
  enrollments: Map<string, MockEnrollmentRow>;
  milestones: Map<string, MockMilestoneRow>;
  certificates: Map<string, MockCertificateRow>;
  certificatesByCode: Map<string, MockCertificateRow>;
  activeToken: string | null;
}

export function createE2EBackendStore(): E2EBackendStore {
  return {
    usersByEmail: new Map(),
    usersByToken: new Map(),
    profilesByUserId: new Map(),
    enrollments: new Map(),
    milestones: new Map(),
    certificates: new Map(),
    certificatesByCode: new Map(),
    activeToken: null,
  };
}

function makeFakeJwt(userId: string, email: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      email,
      role: 'authenticated',
      aud: 'authenticated',
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString('base64url');
  const sig = randomBytes(16).toString('base64url');
  return `${header}.${payload}.${sig}`;
}

function buildSupabaseUserJson(u: MockUser) {
  return {
    id: u.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: u.email,
    email_confirmed_at: u.createdAt,
    confirmed_at: u.createdAt,
    user_metadata: {
      full_name: u.fullName,
    },
    app_metadata: {
      provider: 'email',
      providers: ['email'],
    },
    created_at: u.createdAt,
    updated_at: u.createdAt,
  };
}

function buildSupabaseSession(u: MockUser, token: string) {
  return {
    access_token: token,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: `refresh_${u.id}`,
    user: buildSupabaseUserJson(u),
  };
}

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

function extractUserFromRequest(store: E2EBackendStore, route: Route): MockUser | null {
  const authHeader = route.request().headers()['authorization'] ?? '';
  const bearer = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (bearer && store.usersByToken.has(bearer)) {
    return store.usersByToken.get(bearer) ?? null;
  }
  if (store.activeToken && store.usersByToken.has(store.activeToken)) {
    return store.usersByToken.get(store.activeToken) ?? null;
  }
  return null;
}

/**
 * Installs deterministic Supabase Auth, REST, and /api/learner/* routes for Playwright
 * unless E2E_LIVE_SUPABASE=1 is set. Also aborts external Pyodide CDN requests so
 * the in-browser offline Python transpiler executes immediately with zero CDN flake.
 */
export async function attachE2EBackendMocks(
  page: Page,
  store: E2EBackendStore
): Promise<{ isLiveSupabase: boolean }> {
  const isLiveSupabase = process.env.E2E_LIVE_SUPABASE === '1';

  // Keep sandbox runs fast & deterministic without blocking on external jsDelivr CDN
  await page.route('https://cdn.jsdelivr.net/**', (route) => route.abort());

  if (isLiveSupabase) {
    return { isLiveSupabase: true };
  }

  // Mock Supabase Auth endpoints
  await page.route('**/auth/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathname = url.pathname;
    const method = req.method().toUpperCase();

    if (pathname.endsWith('/signup') && method === 'POST') {
      const body = (req.postDataJSON() ?? {}) as {
        email?: string;
        password?: string;
        data?: { full_name?: string };
      };
      const email = String(body.email ?? '').trim().toLowerCase();
      const password = String(body.password ?? '');
      const fullName = String(body.data?.full_name ?? 'Learner').trim() || 'Learner';

      if (!email || !password) {
        return route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'invalid_request', error_description: 'Email and password required' }),
        });
      }

      if (store.usersByEmail.has(email)) {
        return route.fulfill({
          status: 422,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'User already registered' }),
        });
      }

      const id = `usr_${randomBytes(6).toString('hex')}`;
      const user: MockUser = {
        id,
        email,
        fullName,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      store.usersByEmail.set(email, user);
      store.profilesByUserId.set(id, {
        id,
        full_name: fullName,
        headline: 'Capstone Builder',
        study_streak: 1,
        last_active_date: null,
        notification_preferences: { welcome: true, completion: true, weeklyDigest: true },
      });

      const token = makeFakeJwt(id, email);
      store.usersByToken.set(token, user);
      store.activeToken = token;

      const session = buildSupabaseSession(user, token);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(session),
      });
    }

    if (pathname.endsWith('/token') && method === 'POST') {
      const body = (req.postDataJSON() ?? {}) as {
        email?: string;
        password?: string;
        refresh_token?: string;
      };
      const grantType = url.searchParams.get('grant_type');

      if (grantType === 'refresh_token' && body.refresh_token) {
        const userId = body.refresh_token.replace(/^refresh_/, '');
        const user = Array.from(store.usersByEmail.values()).find((u) => u.id === userId);
        if (!user) {
          return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_grant' }) });
        }
        const token = makeFakeJwt(user.id, user.email);
        store.usersByToken.set(token, user);
        store.activeToken = token;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(buildSupabaseSession(user, token)),
        });
      }

      const email = String(body.email ?? '').trim().toLowerCase();
      const password = String(body.password ?? '');
      const user = store.usersByEmail.get(email);
      if (!user || user.passwordHash !== hashPassword(password)) {
        return route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }),
        });
      }

      const token = makeFakeJwt(user.id, user.email);
      store.usersByToken.set(token, user);
      store.activeToken = token;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(buildSupabaseSession(user, token)),
      });
    }

    if (pathname.endsWith('/user') && method === 'GET') {
      const user = extractUserFromRequest(store, route);
      if (!user) {
        return route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Auth session missing!' }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(buildSupabaseUserJson(user)),
      });
    }

    if (pathname.endsWith('/logout') && method === 'POST') {
      store.activeToken = null;
      return route.fulfill({ status: 204, body: '' });
    }

    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });

  // Mock Supabase PostgREST endpoints for authenticated user reads/profile upserts
  await page.route('**/rest/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathname = url.pathname;
    const method = req.method().toUpperCase();
    const accept = req.headers()['accept'] ?? '';
    const user = extractUserFromRequest(store, route);

    if (pathname.endsWith('/rpc/verify_certificate_by_code')) {
      const body = (req.postDataJSON() ?? {}) as { p_code?: string };
      const code = String(body.p_code ?? '').trim().toUpperCase();
      const found = store.certificatesByCode.get(code);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(found ? [found] : []),
      });
    }

    if (!user) {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'JWT required' }),
      });
    }

    if (pathname.endsWith('/profiles')) {
      if (method === 'GET') {
        const profile = store.profilesByUserId.get(user.id) ?? null;
        if (accept.includes('vnd.pgrst.object')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(profile),
          });
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(profile ? [profile] : []),
        });
      }

      if (method === 'POST' || method === 'PATCH') {
        const body = (req.postDataJSON() ?? {}) as Record<string, unknown>;
        const existing = store.profilesByUserId.get(user.id) ?? {
          id: user.id,
          full_name: user.fullName,
          headline: 'Capstone Builder',
          study_streak: 1,
          last_active_date: null,
          notification_preferences: { welcome: true, completion: true, weeklyDigest: true },
        };
        const updated = {
          ...existing,
          full_name: typeof body.full_name === 'string' ? body.full_name : existing.full_name,
          headline: typeof body.headline === 'string' ? body.headline : existing.headline,
          notification_preferences:
            (body.notification_preferences as Record<string, boolean> | undefined) ??
            existing.notification_preferences,
        };
        store.profilesByUserId.set(user.id, updated);
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(updated),
        });
      }
    }

    if (pathname.endsWith('/enrollments')) {
      const rows = Array.from(store.enrollments.values()).filter((r) => r.user_id === user.id);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rows),
      });
    }

    if (pathname.endsWith('/milestone_progress')) {
      const rows = Array.from(store.milestones.values()).filter((r) => r.user_id === user.id);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rows),
      });
    }

    if (pathname.endsWith('/capstone_certificates')) {
      const rows = Array.from(store.certificates.values()).filter((r) => r.user_id === user.id);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rows),
      });
    }

    return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
  });

  // Mock server-verified /api/learner/* routes backed by the same stateful E2E store
  await page.route('**/api/learner/enrollments', async (route) => {
    const user = extractUserFromRequest(store, route);
    if (!user) {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Authentication required.' }),
      });
    }
    const body = (route.request().postDataJSON() ?? {}) as {
      courseId?: string;
      currentModuleIndex?: number;
    };
    const courseId = String(body.courseId ?? '');
    const key = `${user.id}:${courseId}`;
    const existing = store.enrollments.get(key);
    const next: MockEnrollmentRow = {
      user_id: user.id,
      course_id: courseId,
      enrolled_at: existing?.enrolled_at ?? new Date().toISOString(),
      current_module_index: Math.max(
        existing?.current_module_index ?? 0,
        Number(body.currentModuleIndex ?? 0)
      ),
      version: (existing?.version ?? 0) + 1,
    };
    store.enrollments.set(key, next);
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: true,
        enrollment: {
          courseId: next.course_id,
          enrolledAt: next.enrolled_at,
          currentModuleIndex: next.current_module_index,
          version: next.version,
        },
      }),
    });
  });

  await page.route('**/api/learner/milestones', async (route) => {
    const user = extractUserFromRequest(store, route);
    if (!user) {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Authentication required.' }),
      });
    }
    const body = (route.request().postDataJSON() ?? {}) as {
      courseId?: string;
      moduleId?: string;
      record?: Record<string, unknown>;
    };
    const courseId = String(body.courseId ?? '');
    const moduleId = String(body.moduleId ?? '');
    const record = body.record ?? {};
    const key = `${user.id}:${courseId}:${moduleId}`;
    const existing = store.milestones.get(key);
    const next: MockMilestoneRow = {
      user_id: user.id,
      course_id: courseId,
      module_id: moduleId,
      completed: Boolean(record.completed),
      completed_at: (record.completedAt as string | null) ?? null,
      artifact_payload: {
        ...record,
        curriculumVersion: 2,
      },
      version: (existing?.version ?? 0) + 1,
    };
    store.milestones.set(key, next);
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, version: next.version }),
    });
  });

  await page.route('**/api/learner/certificates', async (route) => {
    const user = extractUserFromRequest(store, route);
    if (!user) {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Authentication required.' }),
      });
    }
    const body = (route.request().postDataJSON() ?? {}) as {
      courseId?: string;
      learnerName?: string;
      capstoneTitle?: string;
      capstoneSummary?: string;
      artifactUrl?: string;
      rubricBreakdown?: Array<{ criterion: string; earned: number; max: number; passed: boolean }>;
    };
    const courseId = String(body.courseId ?? '');
    const course = getCourseById(courseId);
    if (!course) {
      return route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Valid courseId is required.' }),
      });
    }

    const completedCount = Array.from(store.milestones.values()).filter(
      (m) => m.user_id === user.id && m.course_id === courseId && m.completed
    ).length;
    if (completedCount < course.modules.length - 1) {
      return route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({
          error: `Complete prerequisite lessons (${completedCount}/${course.modules.length - 1}) first.`,
        }),
      });
    }

    const certKey = `${user.id}:${courseId}`;
    const existing = store.certificates.get(certKey);
    if (existing) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          alreadyIssued: true,
          certificate: {
            courseId: existing.course_id,
            courseTitle: existing.course_title,
            track: existing.track,
            verificationCode: existing.verification_code,
            learnerName: existing.learner_name,
            capstoneTitle: existing.capstone_title,
            capstoneSummary: existing.capstone_summary,
            artifactUrl: existing.artifact_url,
            rubricScore: existing.rubric_score,
            rubricBreakdown: existing.rubric_breakdown,
            skillsVerified: existing.skills_verified,
            instructorName: existing.instructor_name,
            instructorRole: existing.instructor_role,
            instructorOrg: existing.instructor_org,
            issuedAt: existing.issued_at,
          },
        }),
      });
    }

    const prefix = courseId.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase();
    const verificationCode = `APEX-${new Date().getUTCFullYear()}-${prefix}-${randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;
    const score = (body.rubricBreakdown ?? []).reduce(
      (sum, item) => sum + (item.passed ? item.max : 0),
      0
    );
    const issuedAt = new Date().toISOString();
    const row: MockCertificateRow = {
      user_id: user.id,
      course_id: courseId,
      course_title: course.title,
      track: course.track,
      verification_code: verificationCode,
      learner_name: user.fullName || String(body.learnerName ?? 'Learner'),
      capstone_title: String(body.capstoneTitle ?? course.capstoneTitle),
      capstone_summary: String(body.capstoneSummary ?? ''),
      artifact_url: String(body.artifactUrl ?? ''),
      rubric_score: score,
      rubric_breakdown: body.rubricBreakdown ?? [],
      skills_verified: COURSE_SKILLS_VERIFIED[courseId] ?? course.outcomes.slice(0, 4),
      instructor_name: course.instructor.name,
      instructor_role: course.instructor.role,
      instructor_org: course.instructor.organization,
      issued_at: issuedAt,
    };
    store.certificates.set(certKey, row);
    store.certificatesByCode.set(verificationCode.toUpperCase(), row);

    return route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: true,
        certificate: {
          courseId: row.course_id,
          courseTitle: row.course_title,
          track: row.track,
          verificationCode: row.verification_code,
          learnerName: row.learner_name,
          capstoneTitle: row.capstone_title,
          capstoneSummary: row.capstone_summary,
          artifactUrl: row.artifact_url,
          rubricScore: row.rubric_score,
          rubricBreakdown: row.rubric_breakdown,
          skillsVerified: row.skills_verified,
          instructorName: row.instructor_name,
          instructorRole: row.instructor_role,
          instructorOrg: row.instructor_org,
          issuedAt: row.issued_at,
        },
      }),
    });
  });

  await page.route('**/api/certificates/verify*', async (route) => {
    const url = new URL(route.request().url());
    const code = (url.searchParams.get('code') ?? '').trim().toUpperCase();
    const match = store.certificatesByCode.get(code);
    if (!match) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ configured: true, found: false }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        configured: true,
        found: true,
        certificate: {
          courseId: match.course_id,
          courseTitle: match.course_title,
          track: match.track,
          verificationCode: match.verification_code,
          learnerName: match.learner_name,
          capstoneTitle: match.capstone_title,
          capstoneSummary: match.capstone_summary,
          artifactUrl: match.artifact_url,
          rubricScore: match.rubric_score,
          rubricBreakdown: [],
          skillsVerified: match.skills_verified,
          instructorName: match.instructor_name,
          instructorRole: match.instructor_role,
          instructorOrg: match.instructor_org,
          issuedAt: match.issued_at,
        },
      }),
    });
  });

  await page.route('**/api/notifications/dispatch', async (route) => {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, mode: 'e2e_mock' }),
    });
  });

  return { isLiveSupabase: false };
}
