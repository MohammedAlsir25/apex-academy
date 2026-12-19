'use client';

import React, { useEffect, useRef } from 'react';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: Record<string, unknown>) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
  prompt: (listener?: (notification: unknown) => void) => void;
  cancel: () => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Google Identity Services failed to load'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

async function createNonce(): Promise<{ rawNonce: string; hashedNonce: string }> {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  const rawNonce = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const digest = await window.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(rawNonce)
  );
  const hashedNonce = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
  return { rawNonce, hashedNonce };
}

interface GoogleOneTapProps {
  clientId: string;
  mode: 'signin' | 'signup';
  onCredential: (credential: string, rawNonce: string) => void | Promise<void>;
  onUnavailable: () => void;
}

/**
 * Google Identity Services button + One Tap prompt.
 * The ID token is exchanged with Supabase via signInWithIdToken, so the
 * user never sees the supabase.co OAuth redirect/consent domain.
 * Any load/initialisation failure calls onUnavailable so the caller can
 * fall back to the classic OAuth redirect flow.
 */
export function GoogleOneTap({ clientId, mode, onCredential, onUnavailable }: GoogleOneTapProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onCredential);
  const unavailableRef = useRef(onUnavailable);
  callbackRef.current = onCredential;
  unavailableRef.current = onUnavailable;

  useEffect(() => {
    let cancelled = false;
    const timeout = window.setTimeout(() => {
      if (!cancelled && !buttonRef.current?.hasChildNodes()) unavailableRef.current();
    }, 6000);

    async function init() {
      try {
        const [{ rawNonce, hashedNonce }] = await Promise.all([
          createNonce(),
          loadGoogleIdentityScript(),
        ]);
        if (cancelled) return;
        const googleId = window.google?.accounts?.id;
        if (!googleId || !buttonRef.current) throw new Error('GIS unavailable');

        googleId.initialize({
          client_id: clientId,
          nonce: hashedNonce,
          use_fedcm_for_prompt: true,
          callback: (response: GoogleCredentialResponse) => {
            if (response.credential) {
              void callbackRef.current(response.credential, rawNonce);
            } else {
              unavailableRef.current();
            }
          },
        });

        googleId.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: Math.min(400, Math.max(240, buttonRef.current.clientWidth || 320)),
        });

        // One Tap prompt (may be suppressed by Google cooldown/FedCM rules;
        // the rendered button above remains the primary path).
        googleId.prompt();
      } catch {
        if (!cancelled) unavailableRef.current();
      }
    }

    void init();
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      try {
        window.google?.accounts?.id?.cancel();
      } catch {
        // ignore
      }
    };
  }, [clientId, mode]);

  return <div ref={buttonRef} className="min-h-11 w-full [&>div]:mx-auto" aria-label="Continue with Google" />;
}
