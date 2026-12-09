'use client';

import React, { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import {
  SSR_COHORT_ANCHOR_DATE,
  getActiveCohortWindow,
  type CohortWindowInfo,
} from '@/lib/grand-slam-offer';

const subscribeNoop = () => () => {};

/**
 * Hydration-safe reduced motion hook:
 * Always returns false during SSR and initial client hydration, then reflects
 * prefers-reduced-motion after mount to prevent attribute mismatches.
 */
export function useSafeReducedMotion(): boolean {
  const prefersReducedMotion = useReducedMotion();
  const hasMounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  return hasMounted ? Boolean(prefersReducedMotion) : false;
}

/**
 * Hydration-safe active cohort window: renders deterministically during SSR and
 * initial hydration, then updates to the visitor's current UTC calendar date.
 */
export function useActiveCohortWindow(): CohortWindowInfo {
  const hasMounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  return useMemo(
    () => getActiveCohortWindow(hasMounted ? new Date() : SSR_COHORT_ANCHOR_DATE),
    [hasMounted]
  );
}

/**
 * Hydration-safe UTC year for footer copyright without SSR/client clock mismatch.
 */
export function useCurrentUtcYear(): number {
  const hasMounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  return useMemo(
    () => (hasMounted ? new Date().getUTCFullYear() : SSR_COHORT_ANCHOR_DATE.getUTCFullYear()),
    [hasMounted]
  );
}

/**
 * AWSMD-inspired smooth architectural deceleration curve & Apple Design spring presets
 */
export const AWSMD_EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_CRITICALLY_DAMPED = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.36,
};

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.26,
};

export const SPRING_MOMENTUM = {
  type: 'spring' as const,
  bounce: 0.18,
  duration: 0.4,
};

/**
 * Exponential momentum projection (Apple WWDC Designing Fluid Interfaces).
 * Projects resting coordinate from release velocity in px/s.
 */
export function projectMomentum(
  initialVelocityPxPerSec: number,
  decelerationRate = 0.996
): number {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive soft edge resistance (rubber-banding) when dragging past a bound.
 */
export function rubberbandClamp(
  overshoot: number,
  dimension = 220,
  constant = 0.55
): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function FluidMotionProvider({ children }: { children: React.ReactNode }) {
  const hasMounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  return <MotionConfig reducedMotion={hasMounted ? 'user' : 'never'}>{children}</MotionConfig>;
}

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  className?: string;
}

/**
 * AWSMD-inspired viewport-triggered smooth entrance reveal.
 * Uses GPU-composited opacity + transform only, strictly deterministic on SSR & client,
 * and automatically honors prefers-reduced-motion via MotionConfig.
 */
export function ScrollReveal({
  children,
  delay = 0,
  yOffset = 20,
  className = '',
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.56, delay, ease: AWSMD_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface FluidSheetProps {
  children: React.ReactNode;
  onClose: () => void;
  ariaLabelledBy: string;
  maxWidthClass?: string;
}

/**
 * Interruptible, swipe-to-dismiss modal sheet with 1:1 pointer tracking,
 * upward rubber-band resistance, exponential momentum projection on release,
 * backdrop scrim dimming, and Escape-key dismissal.
 */
export function FluidSheet({
  children,
  onClose,
  ariaLabelledBy,
  maxWidthClass = 'max-w-4xl',
}: FluidSheetProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const y = useMotionValue(0);
  const scrimOpacity = useTransform(y, [0, 320], [1, 0.15]);
  const sheetScale = useTransform(y, [0, 320], [1, 0.96]);

  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startYRef = useRef(0);
  const startOffsetYRef = useRef(0);
  const historyRef = useRef<Array<{ y: number; t: number }>>([]);
  const closingRef = useRef(false);

  const dismissSmoothly = useCallback(
    (velocity = 0) => {
      if (closingRef.current) return;
      closingRef.current = true;

      if (prefersReducedMotion) {
        onClose();
        return;
      }

      const controls = animate(y, 520, {
        type: 'spring',
        bounce: 0,
        duration: 0.28,
        velocity,
      });
      controls.then(() => {
        onClose();
      });
    },
    [onClose, prefersReducedMotion, y]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissSmoothly(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismissSmoothly]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, textarea, select, label, [data-sheet-body]')) {
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    draggingRef.current = true;
    pointerIdRef.current = e.pointerId;
    startYRef.current = e.clientY;
    startOffsetYRef.current = y.get();
    historyRef.current = [{ y: e.clientY, t: performance.now() }];
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;

    const rawDelta = e.clientY - startYRef.current + startOffsetYRef.current;
    const nextY = rawDelta < 0 ? rubberbandClamp(rawDelta, 220, 0.5) : rawDelta;
    y.set(nextY);

    const now = performance.now();
    historyRef.current.push({ y: e.clientY, t: now });
    if (historyRef.current.length > 6) {
      historyRef.current.shift();
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    pointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const samples = historyRef.current;
    let velocityPxPerSec = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt > 0.004) {
        velocityPxPerSec = (last.y - first.y) / dt;
      }
    }

    const currentY = y.get();
    const projectedY = currentY + projectMomentum(velocityPxPerSec, 0.994);

    if (projectedY > 120 || currentY > 140) {
      dismissSmoothly(Math.max(velocityPxPerSec, 320));
    } else {
      animate(y, 0, {
        type: 'spring',
        bounce: 0.14,
        duration: 0.34,
        velocity: velocityPxPerSec,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: AWSMD_EASE }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
    >
      {/* Light-tinted dimming scrim */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { opacity: scrimOpacity }}
        onClick={() => dismissSmoothly(0)}
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
      />

      {/* Fluid Sheet Container */}
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 36, scale: 0.96 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 28, scale: 0.97 }
        }
        transition={SPRING_CRITICALLY_DAMPED}
        style={prefersReducedMotion ? undefined : { y, scale: sheetScale }}
        className={`relative z-10 w-full ${maxWidthClass} bg-white text-[#0F172A] rounded-t-3xl sm:rounded-3xl shadow-[0_32px_80px_rgba(15,23,42,0.18)] ring-1 ring-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col`}
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="bg-[#F8FAFC] text-[#0F172A] shrink-0 select-none touch-none cursor-grab active:cursor-grabbing flex flex-col min-h-0 flex-1"
        >
          <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-slate-300" />
          </div>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}
