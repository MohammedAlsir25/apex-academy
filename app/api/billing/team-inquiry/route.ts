import { type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { createSafeErrorResponse } from '@/lib/server/error-tracker';
import { recordSpendAndCheckBudget } from '@/lib/server/spend-guard';
import { saveB2BTeamLead } from '@/lib/server/entitlements';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'b2b_team_inquiry',
    limit: 10,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return jsonWithCors(request, { error: 'Invalid inquiry payload.' }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const companyName =
    typeof raw.companyName === 'string' ? raw.companyName.trim().slice(0, 140) : '';
  const contactEmail =
    typeof raw.contactEmail === 'string'
      ? raw.contactEmail.trim().toLowerCase().slice(0, 180)
      : '';
  const planInterest =
    raw.planInterest === 'team_seats' ||
    raw.planInterest === 'employer_verification' ||
    raw.planInterest === 'enterprise_bundle'
      ? raw.planInterest
      : 'team_seats';
  const rawTeamSize = typeof raw.teamSize === 'number' ? raw.teamSize : Number(raw.teamSize);
  const teamSize =
    Number.isFinite(rawTeamSize) && rawTeamSize >= 1
      ? Math.min(50000, Math.floor(rawTeamSize))
      : 5;
  const notes =
    typeof raw.notes === 'string' ? raw.notes.trim().slice(0, 800) : undefined;

  if (companyName.length < 2) {
    return jsonWithCors(
      request,
      { error: 'Please enter your company or organization name.' },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(contactEmail)) {
    return jsonWithCors(
      request,
      { error: 'Please enter a valid work email address.' },
      { status: 400 }
    );
  }

  try {
    await recordSpendAndCheckBudget('api_writes', 1);

    let userId: string | null = null;
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      userId = data?.user?.id ?? null;
    }

    const lead = await saveB2BTeamLead({
      userId,
      companyName,
      contactEmail,
      planInterest,
      teamSize,
      notes,
    });

    return jsonWithCors(
      request,
      {
        ok: true,
        inquiryId: lead.id,
        message: 'Inquiry received. Our B2B partnerships team will follow up with your onboarding invoice.',
      },
      { status: 201 }
    );
  } catch (err) {
    return createSafeErrorResponse({
      route: '/api/billing/team-inquiry',
      error: err,
      publicMessage: 'Unable to submit inquiry right now. Please try again.',
    });
  }
}
