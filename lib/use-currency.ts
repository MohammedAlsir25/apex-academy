'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { BillingCurrency } from './pricing';

const STORAGE_KEY = 'apex-currency';
const listeners = new Set<() => void>();
let memoryValue: BillingCurrency | null = null;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): BillingCurrency {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'USD' || stored === 'AED') return stored;
  } catch {
    // Storage unavailable (private mode) — keep AED default.
  }
  return memoryValue ?? 'AED';
}

function getServerSnapshot(): BillingCurrency {
  return 'AED';
}

/**
 * AED-first presentation: new visitors see AED; a stored preference
 * (from the currency toggle) is respected on return visits.
 */
export function useCurrency(): [BillingCurrency, (next: BillingCurrency) => void] {
  const currency = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setCurrency = useCallback((next: BillingCurrency) => {
    memoryValue = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures; still notify listeners for this session.
    }
    listeners.forEach((listener) => listener());
  }, []);

  return [currency, setCurrency];
}
