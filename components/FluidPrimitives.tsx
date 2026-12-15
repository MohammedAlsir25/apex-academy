'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import {
  SSR_COHORT_ANCHOR_DATE,
  getActiveCohortWindow,
  type CohortWindowInfo,
} from '@/lib/included-templates';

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
  duration: 0.24,
};

export const SPRING_MOMENTUM = {
  type: 'spring' as const,
  bounce: 0.18,
  duration: 0.4,
};

export const SPRING_EXAGGERATION = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 18,
  mass: 0.9,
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

interface RollingNumberProps {
  value: number;
  fromValue?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  useGrouping?: boolean;
  duration?: number;
  animateOnMount?: boolean;
  className?: string;
}

/**
 * Rolling odometer number readout with tabular-nums stability.
 * Renders the target number deterministically during SSR and rolls smoothly
 * on updates or mount without layout jitter.
 */
export function RollingNumber({
  value,
  fromValue,
  decimals = 0,
  prefix = '',
  suffix = '',
  useGrouping = true,
  duration = 0.55,
  animateOnMount = false,
  className = '',
}: RollingNumberProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);
  const currentRef = useRef<number>(
    animateOnMount && typeof fromValue === 'number' ? fromValue : value
  );
  const mountedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = value;
      return;
    }

    if (!mountedRef.current) {
      mountedRef.current = true;
      if (!animateOnMount) {
        currentRef.current = value;
        return;
      }
    }

    const start = currentRef.current;
    if (Math.abs(start - value) < 0.0001) {
      currentRef.current = value;
      const frame = window.requestAnimationFrame(() => {
        setDisplayValue(value);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const controls = animate(start, value, {
      duration,
      ease: AWSMD_EASE,
      onUpdate: (latest) => {
        currentRef.current = latest;
        setDisplayValue(latest);
      },
      onComplete: () => {
        currentRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      controls.stop();
    };
  }, [animateOnMount, duration, prefersReducedMotion, value]);

  const effectiveValue = prefersReducedMotion ? value : displayValue;

  const formatted = useMemo(() => {
    const fixed = Number(effectiveValue.toFixed(decimals));
    if (!useGrouping) {
      return fixed.toFixed(decimals);
    }
    return fixed.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }, [decimals, effectiveValue, useGrouping]);

  return (
    <span className={`tabular-nums inline-block ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface AttentionPulseProps {
  changeKey: string | number | boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Change Blindness guard: softly draws visual attention when counters,
 * prices, or verified status flags mutate dynamically.
 */
export function AttentionPulse({
  changeKey,
  children,
  className = '',
}: AttentionPulseProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const initializedRef = useRef(false);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      return;
    }
    if (prefersReducedMotion) return;
    const frame = window.requestAnimationFrame(() => setPulsing(true));
    const timer = window.setTimeout(() => setPulsing(false), 480);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [changeKey, prefersReducedMotion]);

  return (
    <motion.span
      animate={
        pulsing && !prefersReducedMotion
          ? { scale: [1, 1.06, 0.985, 1] }
          : { scale: 1 }
      }
      transition={{ duration: 0.34, ease: AWSMD_EASE }}
      className={`inline-flex items-center transition-shadow duration-300 ${
        pulsing ? 'ring-2 ring-[#F2A900]/75 rounded-lg' : ''
      } ${className}`}
    >
      {children}
    </motion.span>
  );
}

export interface LaborStep {
  id: string;
  label: string;
}

interface LaborIllusionStepperProps {
  steps: LaborStep[];
  activeStep: number;
  title?: string;
  className?: string;
}

/**
 * Labor Illusion transparent verification feed: communicates genuine multi-step
 * evaluation work clearly while keeping total wait snappy.
 */
export function LaborIllusionStepper({
  steps,
  activeStep,
  title = 'Running automated verification',
  className = '',
}: LaborIllusionStepperProps) {
  const prefersReducedMotion = useSafeReducedMotion();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
      transition={SPRING_SNAPPY}
      className={`rounded-xl bg-white border border-[#0056D2]/25 p-4 space-y-2.5 shadow-xs ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0056D2]">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>{title}</span>
        </span>
        <span className="font-mono text-[11px] tabular-nums text-[#5B6B82]">
          {Math.min(activeStep + 1, steps.length)}/{steps.length}
        </span>
      </div>

      <div className="space-y-1.5">
        {steps.map((step, idx) => {
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;
          return (
            <div
              key={step.id}
              className={`flex items-center gap-2 text-xs transition-opacity duration-200 ${
                isDone
                  ? 'text-emerald-700 font-semibold'
                  : isCurrent
                    ? 'text-[#0F172A] font-bold'
                    : 'text-[#94A3B8]'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : isCurrent ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#0056D2] border-t-transparent animate-spin shrink-0" />
              ) : (
                <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
              )}
              <span>{step.label}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/**
 * Domain-matched Skeleton Screen for the Interactive Lesson Workspace
 */
export function WorkspaceSkeleton() {
  return (
    <div
      role="status"
      aria-label="Preparing lesson workspace"
      className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]"
    >
      <div className="border-b border-slate-200 bg-white px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="skeleton-shimmer h-9 w-28 rounded-lg" />
          <div className="space-y-1.5">
            <div className="skeleton-shimmer h-3 w-24 rounded" />
            <div className="skeleton-shimmer h-4 w-48 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="skeleton-shimmer hidden sm:block h-8 w-28 rounded-lg" />
          <div className="skeleton-shimmer h-9 w-20 rounded-lg" />
        </div>
      </div>

      <div className="max-w-[960px] mx-auto w-full px-5 sm:px-8 py-8 space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div className="skeleton-shimmer h-4 w-40 rounded" />
            <div className="skeleton-shimmer h-4 w-16 rounded" />
          </div>
          <div className="skeleton-shimmer h-8 w-2/3 rounded-lg" />
          <div className="grid grid-cols-3 gap-2">
            <div className="skeleton-shimmer h-11 rounded-xl" />
            <div className="skeleton-shimmer h-11 rounded-xl" />
            <div className="skeleton-shimmer h-11 rounded-xl" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="skeleton-shimmer h-4 w-full rounded" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded" />
            <div className="skeleton-shimmer h-4 w-3/4 rounded" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="skeleton-shimmer h-5 w-44 rounded" />
          <div className="skeleton-shimmer h-52 w-full rounded-xl" />
          <div className="flex justify-end">
            <div className="skeleton-shimmer h-11 w-48 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Domain-matched Skeleton Screen for Portfolio & Credential Lookup
 */
export function PortfolioSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading verified portfolio and credentials"
      className="max-w-[1200px] mx-auto px-6 py-12 space-y-8"
    >
      <div className="space-y-3">
        <div className="skeleton-shimmer h-4 w-36 rounded" />
        <div className="skeleton-shimmer h-9 w-80 max-w-full rounded-lg" />
        <div className="skeleton-shimmer h-4 w-96 max-w-full rounded" />
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
          >
            <div className="skeleton-shimmer h-4 w-24 rounded" />
            <div className="skeleton-shimmer h-6 w-3/4 rounded" />
            <div className="skeleton-shimmer h-16 w-full rounded-xl" />
            <div className="skeleton-shimmer h-9 w-32 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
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
      transition={{ duration: 0.52, delay, ease: AWSMD_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}


/**
 * Modal focus management (Section 8): moves focus into the dialog on open,
 * traps Tab/Shift+Tab inside it, locks body scroll, and returns focus to
 * the element that opened it on close. Escape handling stays with callers.
 */
export function useDialogFocus(
  containerRef: React.RefObject<HTMLElement | null>,
  active: boolean = true
) {
  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusable = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0);

    const focusTimer = window.setTimeout(() => {
      const items = focusable();
      (items[0] ?? container).focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (current === first || !container.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !container.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, active]);
}

interface FluidSheetProps {
  children: React.ReactNode;
  onClose: () => void;
  ariaLabelledBy: string;
  maxWidthClass?: string;
  transformOrigin?: string;
}

/**
 * Interruptible, swipe-to-dismiss modal sheet with 1:1 pointer tracking,
 * upward rubber-band resistance, origin-aware scale transition, exponential
 * momentum fling projection on release, backdrop scrim dimming, and Escape dismissal.
 */
export function FluidSheet({
  children,
  onClose,
  ariaLabelledBy,
  maxWidthClass = 'max-w-4xl',
  transformOrigin = 'center center',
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
  const sheetRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(sheetRef);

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
    if (
      (e.target as HTMLElement).closest(
        'button, a, input, textarea, select, label, [data-sheet-body]'
      )
    ) {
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
      ref={sheetRef}
      tabIndex={-1}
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
            : { opacity: 0, y: 36, scale: 0.95 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 28, scale: 0.96 }
        }
        transition={SPRING_CRITICALLY_DAMPED}
        style={
          prefersReducedMotion
            ? { transformOrigin }
            : { y, scale: sheetScale, transformOrigin }
        }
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
