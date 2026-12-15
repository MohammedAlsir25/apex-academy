'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { Briefcase, Maximize2, Play, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CourseCoverImage } from './CourseCoverImage';
import { useDialogFocus, useSafeReducedMotion } from './FluidPrimitives';

interface CourseHeroImagePreviewProps {
  src: StaticImageData | string;
  alt: string;
  courseId?: string;
  courseTitle: string;
  courseTrack: string;
  courseLevel: string;
  previewHref: string;
  outcome?: {
    roleTitle: string;
    completionWeeks: string;
  };
}

export function CourseHeroImagePreview({
  src,
  alt,
  courseId,
  courseTitle,
  courseTrack,
  courseLevel,
  previewHref,
  outcome,
}: CourseHeroImagePreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(dialogRef, isOpen);
  const titleId = useId();
  const prefersReducedMotion = useSafeReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        window.setTimeout(() => {
          triggerRef.current?.focus();
        }, 0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 0);
  };

  return (
    <>
      <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-lg">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          data-testid="course-hero-image-trigger"
          className="group relative block aspect-[4/3] w-full bg-[#0056D2] overflow-hidden cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE264] focus-visible:ring-inset"
        >
          <CourseCoverImage
            src={src}
            alt={alt}
            decorative
            courseId={courseId}
            track={courseTrack}
            variant="hero"
            sizes="(max-width: 1024px) 100vw, 480px"
            priority
          />
          <span className="z-30 absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 border border-slate-200 text-xs font-semibold text-[#0F172A] shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
            <Maximize2 className="w-3.5 h-3.5 text-[#0056D2] shrink-0" />
            <span>Expand Image</span>
            <span className="sr-only">— full-size cover preview for {courseTitle}</span>
          </span>
        </button>

        {outcome && (
          <div className="p-5 border-t border-slate-200 grid grid-cols-2 gap-4 bg-white">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6B82]">
                Target Career Role
              </p>
              <p className="mt-1 text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#0056D2] shrink-0" />
                <span>{outcome.roleTitle}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                Suggested Pace
              </p>
              <p className="mt-1 text-base font-extrabold text-[#0056D2] tabular-nums">
                {outcome.completionWeeks}
              </p>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="course-hero-lightbox"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-testid="course-image-lightbox"
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#000B24]/90 backdrop-blur-md"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-2xl overflow-hidden border border-white/20 bg-[#00153D] shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 bg-[#00205B]">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FFE264] truncate">
                    {courseTrack} · {courseLevel}
                  </p>
                  <h2
                    id={titleId}
                    className="text-base sm:text-lg font-extrabold text-white truncate"
                  >
                    {courseTitle}
                  </h2>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={handleClose}
                  aria-label="Close image preview"
                  data-testid="course-image-lightbox-close"
                  className="tactile-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2A900]"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>

              <div className="relative w-full aspect-[4/3] max-h-[72dvh] bg-[#0056D2]">
                <CourseCoverImage
                  src={src}
                  alt={alt}
                  courseId={courseId}
                  track={courseTrack}
                  variant="hero"
                  sizes="(max-width: 1024px) 100vw, 900px"
                  priority
                />
              </div>

              <div className="px-5 py-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#00205B]">
                <p className="text-xs text-white/75">
                  Press <span className="font-mono text-white">Esc</span> or click outside to close preview
                </p>
                <Link
                  href={previewHref}
                  onClick={() => setIsOpen(false)}
                  className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Try Lesson 1 Free</span>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
