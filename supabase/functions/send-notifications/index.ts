// Supabase Edge Function: send-notifications (Hardened v2)
// Fixes applied:
// 1) Fail-closed webhook authentication (requires NOTIFICATION_WEBHOOK_SECRET + supports HMAC/replay timestamp)
// 2) Pre-send idempotency row lock in email_notifications_log (eliminates concurrent race duplicates)
// 3) Batched user lookup + batched idempotency query + batch log upsert in WEEKLY_STREAK_BATCH (eliminates N+1 queries)
// 4) Strict CORS origin allowlist matching APP_URL (never wildcard *)
// 5) Sanitized error responses without leaking stack internals

import { createClient } from 'npm:@supabase/supabase-js@2';

interface NotificationPreferences {
  welcome?: boolean;
  completion?: boolean;
  weeklyStreak?: boolean;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmail(email: string): string {
  const at = email.indexOf('@');
  if (at <= 0) return '***';
  return `${email.slice(0, Math.min(2, at))}***@${email.slice(at + 1)}`;
}

async function constantTimeEquals(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const hashA = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(a)));
  const hashB = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(b)));
  let diff = 0;
  for (let i = 0; i < hashA.length; i++) {
    diff |= hashA[i] ^ hashB[i];
  }
  return diff === 0;
}

async function verifyHmacSignature(
  secret: string,
  timestampRaw: string,
  signatureRaw: string,
  rawBody: string
): Promise<boolean> {
  const ts = Number.parseInt(timestampRaw.trim(), 10);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(ts) || Math.abs(nowSec - ts) > 300) {
    return false;
  }

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${rawBody}`));
  const expectedHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const provided = signatureRaw.replace(/^sha256=/i, '').trim().toLowerCase();
  return provided.length === expectedHex.length && (await constantTimeEquals(provided, expectedHex));
}

function resolveAppUrl(): string {
  const raw = Deno.env.get('APP_URL')?.trim() || 'https://apexacademy.dev';
  return raw.startsWith('http://') || raw.startsWith('https://')
    ? raw.replace(/\/+$/, '')
    : 'https://apexacademy.dev';
}

function buildCorsHeaders(req: Request, appUrl: string): Record<string, string> {
  const origin = req.headers.get('origin')?.trim().toLowerCase() ?? '';
  const allowedOrigin = new URL(appUrl).origin.toLowerCase();
  const headers: Record<string, string> = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Authorization, X-Webhook-Secret, X-Webhook-Signature, X-Webhook-Timestamp',
  };
  if (origin && origin === allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function wrapLayout(opts: {
  eyebrow: string;
  headline: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footerNote: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background-color:#00153D;font-family:Arial,Helvetica,sans-serif;color:#00205B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#00153D;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:20px;overflow:hidden;">
        <tr>
          <td style="background-color:#00205B;padding:28px 32px;border-bottom:3px solid #F2A900;">
            <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#F2A900;">${escapeHtml(opts.eyebrow)}</p>
            <h1 style="margin:8px 0 0 0;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF;">${escapeHtml(opts.headline)}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;font-size:15px;line-height:1.65;color:#00205B;">
            ${opts.bodyHtml}
            <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:26px;">
              <tr><td style="border-radius:9999px;background-color:#F2A900;">
                <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:800;color:#00205B;text-decoration:none;">
                  ${escapeHtml(opts.ctaLabel)} &rarr;
                </a>
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color:#F8FAFC;padding:20px 32px;border-top:1px solid #E2E8F0;font-size:12px;color:#475569;">
            <strong style="color:#00205B;">Apex Academy</strong> &middot; ${escapeHtml(opts.footerNote)}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

async function sendEmailViaAdapter(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  tag: string;
}): Promise<{ provider: 'resend' | 'postmark'; externalMessageId: string | null }> {
  const fromAddress = Deno.env.get('EMAIL_FROM_ADDRESS')?.trim() || 'Apex Academy <onboarding@resend.dev>';
  const preferred = (Deno.env.get('EMAIL_PROVIDER')?.trim().toLowerCase() || '');
  const resendKey = Deno.env.get('RESEND_API_KEY')?.trim() || '';
  const postmarkToken = Deno.env.get('POSTMARK_SERVER_TOKEN')?.trim() || '';

  const usePostmark =
    (preferred === 'postmark' && postmarkToken.length > 5) ||
    (!resendKey && postmarkToken.length > 5);

  if (usePostmark) {
    const res = await fetch('https://api.postmarkapp.com/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Postmark-Server-Token': postmarkToken,
      },
      body: JSON.stringify({
        From: fromAddress,
        To: params.to,
        Subject: params.subject,
        HtmlBody: params.html,
        TextBody: params.text,
        Tag: params.tag,
        MessageStream: 'outbound',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Postmark delivery error (${res.status})`);
    }
    return { provider: 'postmark', externalMessageId: data?.MessageID ?? null };
  }

  if (resendKey.length > 5) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        tags: [{ name: 'event', value: params.tag }],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Resend delivery error (${res.status})`);
    }
    return { provider: 'resend', externalMessageId: data?.id ?? null };
  }

  throw new Error('Email provider secret not configured.');
}

Deno.serve(async (req: Request) => {
  const appUrl = resolveAppUrl();
  const corsHeaders = buildCorsHeaders(req, appUrl);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // FAIL-CLOSED: Reject all webhook requests if secret is missing or invalid
  const configuredSecret = Deno.env.get('NOTIFICATION_WEBHOOK_SECRET')?.trim() || '';
  if (configuredSecret.length < 8) {
    return new Response(
      JSON.stringify({ error: 'Webhook secret not configured on Edge runtime.' }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const rawBody = await req.text();
  const sigHeader = req.headers.get('x-webhook-signature');
  const tsHeader = req.headers.get('x-webhook-timestamp');
  const secretHeader =
    req.headers.get('x-webhook-secret')?.trim() ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
    '';

  let authorized = false;
  if (sigHeader && tsHeader) {
    authorized = await verifyHmacSignature(configuredSecret, tsHeader, sigHeader, rawBody);
  } else if (secretHeader.length > 0) {
    authorized = await constantTimeEquals(secretHeader, configuredSecret);
  }

  if (!authorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized webhook request' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

  try {
    const body = JSON.parse(rawBody);
    const { type, table, record } = body as {
      type?: string;
      table?: string;
      record?: Record<string, unknown>;
    };

    // 1. Welcome email with pre-send atomic lock
    if (type === 'INSERT' && table === 'profiles' && record) {
      const userId = String(record.id || '');
      const learnerName = String(record.full_name || 'Learner');
      const prefs = (record.notification_preferences ?? {}) as NotificationPreferences;
      const idempotencyKey = `welcome:${userId}`;

      if (prefs.welcome === false) {
        return new Response(JSON.stringify({ status: 'skipped_preference' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: userRes } = await supabaseAdmin.auth.admin.getUserById(userId);
      const email = userRes?.user?.email;
      if (!email) {
        return new Response(JSON.stringify({ status: 'no_user_email' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const subject = `Welcome to Apex Academy, ${learnerName}`;
      // Reserve idempotency lock BEFORE external send
      const { error: lockErr } = await supabaseAdmin.from('email_notifications_log').insert({
        user_id: userId,
        event_type: 'welcome',
        recipient_masked: maskEmail(email),
        provider: 'preview',
        status: 'processing',
        subject: subject.slice(0, 240),
        idempotency_key: idempotencyKey,
      });

      if (lockErr?.code === '23505') {
        return new Response(JSON.stringify({ status: 'already_dispatched' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const html = wrapLayout({
        eyebrow: 'Welcome to Apex Academy',
        headline: 'Your engineering workspace is unlocked',
        bodyHtml: `<p>Hi <strong>${escapeHtml(learnerName)}</strong>,</p><p>Your account is active. Pick a capstone track, pass interactive coding assertions, and earn verifiable proof.</p>`,
        ctaLabel: 'Explore Courses',
        ctaUrl: `${appUrl}/#catalog`,
        footerNote: 'Manage email settings inside your Account panel.',
      });
      const text = `Welcome to Apex Academy, ${learnerName}! Explore courses at ${appUrl}/#catalog`;

      try {
        const outcome = await sendEmailViaAdapter({ to: email, subject, html, text, tag: 'welcome' });
        await supabaseAdmin
          .from('email_notifications_log')
          .update({
            provider: outcome.provider,
            status: 'sent',
            external_message_id: outcome.externalMessageId,
          })
          .eq('idempotency_key', idempotencyKey);

        return new Response(JSON.stringify({ status: 'sent', provider: outcome.provider }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch {
        await supabaseAdmin
          .from('email_notifications_log')
          .update({ status: 'failed', error_detail: 'Email adapter send failure' })
          .eq('idempotency_key', idempotencyKey);
        throw new Error('Failed to send welcome email');
      }
    }

    // 2. Course completion email with pre-send atomic lock
    if (type === 'INSERT' && table === 'capstone_certificates' && record) {
      const userId = String(record.user_id || '');
      const courseId = String(record.course_id || '');
      const courseTitle = String(record.course_title || record.capstone_title || 'Capstone Course');
      const capstoneTitle = String(record.capstone_title || courseTitle);
      const learnerName = String(record.learner_name || 'Learner');
      const verificationCode = String(record.verification_code || '');
      const score = Number(record.rubric_score ?? 0);
      const idempotencyKey = `course_completion:${userId}:${courseId}`;

      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('notification_preferences')
        .eq('id', userId)
        .maybeSingle();
      const prefs = (profile?.notification_preferences ?? {}) as NotificationPreferences;

      if (prefs.completion === false) {
        return new Response(JSON.stringify({ status: 'skipped_preference' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: userRes } = await supabaseAdmin.auth.admin.getUserById(userId);
      const email = userRes?.user?.email;
      if (!email) {
        return new Response(JSON.stringify({ status: 'no_user_email' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const verifyUrl = `${appUrl}/?verify=${encodeURIComponent(verificationCode)}`;
      const subject = `Certificate Issued: ${courseTitle} (${score}/100)`;

      const { error: lockErr } = await supabaseAdmin.from('email_notifications_log').insert({
        user_id: userId,
        event_type: 'course_completion',
        course_id: courseId,
        recipient_masked: maskEmail(email),
        provider: 'preview',
        status: 'processing',
        subject: subject.slice(0, 240),
        idempotency_key: idempotencyKey,
      });

      if (lockErr?.code === '23505') {
        return new Response(JSON.stringify({ status: 'already_dispatched' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const html = wrapLayout({
        eyebrow: 'Capstone Verified',
        headline: 'Your certificate is ready to share',
        bodyHtml: `<p>Congratulations, <strong>${escapeHtml(learnerName)}</strong>!</p><p>You passed the Mentor Rubric for <strong>${escapeHtml(courseTitle)}</strong> (${score}/100) for your capstone <em>${escapeHtml(capstoneTitle)}</em>. Credential ID: <code>${escapeHtml(verificationCode)}</code></p>`,
        ctaLabel: 'Verify & Export Certificate',
        ctaUrl: verifyUrl,
        footerNote: 'Disable completion notifications anytime inside Account Settings.',
      });
      const text = `Congratulations ${learnerName}! Verified credential ${verificationCode} for ${courseTitle} (${score}/100): ${verifyUrl}`;

      try {
        const outcome = await sendEmailViaAdapter({
          to: email,
          subject,
          html,
          text,
          tag: 'course_completion',
        });

        await supabaseAdmin
          .from('email_notifications_log')
          .update({
            provider: outcome.provider,
            status: 'sent',
            external_message_id: outcome.externalMessageId,
          })
          .eq('idempotency_key', idempotencyKey);

        return new Response(JSON.stringify({ status: 'sent', provider: outcome.provider }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch {
        await supabaseAdmin
          .from('email_notifications_log')
          .update({ status: 'failed', error_detail: 'Email adapter send failure' })
          .eq('idempotency_key', idempotencyKey);
        throw new Error('Failed to send completion email');
      }
    }

    // 3. Weekly study streak reminder batch (N+1-free batched queries + batch upsert)
    if (type === 'WEEKLY_STREAK_BATCH') {
      const weekKey = new Date().toISOString().slice(0, 10);
      const { data: profiles } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, study_streak, notification_preferences')
        .limit(200);

      if (!profiles || profiles.length === 0) {
        return new Response(JSON.stringify({ status: 'batch_complete', sentCount: 0 }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const candidateKeys = profiles.map((p) => `weekly_streak:${p.id}:${weekKey}`);
      const [{ data: existingLogs }, { data: authUsersData }] = await Promise.all([
        supabaseAdmin
          .from('email_notifications_log')
          .select('idempotency_key')
          .in('idempotency_key', candidateKeys),
        supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      ]);

      const alreadySent = new Set((existingLogs ?? []).map((r) => r.idempotency_key));
      const emailByUserId = new Map<string, string>();
      for (const u of authUsersData?.users ?? []) {
        if (u.id && u.email) emailByUserId.set(u.id, u.email);
      }

      const batchLogs: Array<Record<string, unknown>> = [];
      let sentCount = 0;

      for (const p of profiles) {
        const prefs = (p.notification_preferences ?? {}) as NotificationPreferences;
        const idempotencyKey = `weekly_streak:${p.id}:${weekKey}`;
        if (prefs.weeklyStreak === false || alreadySent.has(idempotencyKey)) continue;

        const email = emailByUserId.get(String(p.id));
        if (!email) continue;

        const streak = Number(p.study_streak ?? 1);
        const subject = `${streak}-day study streak — weekly Apex Academy digest`;
        const html = wrapLayout({
          eyebrow: 'Weekly Study Momentum',
          headline: `${streak}-day streak in progress`,
          bodyHtml: `<p>Keep going, <strong>${escapeHtml(p.full_name || 'Learner')}</strong>! Jump back into your next milestone for 15 minutes today to grow your verified portfolio.</p>`,
          ctaLabel: 'Resume Next Lesson',
          ctaUrl: appUrl,
          footerNote: 'Unsubscribe from weekly reminders anytime in Account Settings.',
        });
        const text = `Hi ${p.full_name || 'Learner'}, you have a ${streak}-day study streak. Continue at ${appUrl}`;

        const outcome = await sendEmailViaAdapter({
          to: email,
          subject,
          html,
          text,
          tag: 'weekly_streak',
        });

        batchLogs.push({
          user_id: p.id,
          event_type: 'weekly_streak',
          recipient_masked: maskEmail(email),
          provider: outcome.provider,
          status: 'sent',
          subject: subject.slice(0, 240),
          external_message_id: outcome.externalMessageId,
          idempotency_key: idempotencyKey,
        });
        sentCount += 1;
      }

      if (batchLogs.length > 0) {
        await supabaseAdmin
          .from('email_notifications_log')
          .upsert(batchLogs, { onConflict: 'idempotency_key' });
      }

      return new Response(JSON.stringify({ status: 'batch_complete', sentCount }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ status: 'ignored_event' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Edge notification processing failed.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
