'use client';

import React from 'react';
import { motion } from 'motion/react';
import { SPRING_MOMENTUM, SPRING_SNAPPY } from './FluidPrimitives';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { SandboxTestResult } from '@/lib/sandbox-engines';

export function renderInlineFormattedText(
  text: string,
  variant: 'light' | 'dark' = 'dark'
): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const code = part.slice(1, -1);
      return (
        <code
          key={`code-${idx}`}
          className={
            variant === 'dark'
              ? 'mx-0.5 inline-block rounded-md bg-white border border-[#0056D2]/30 px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#0F172A]'
              : 'mx-0.5 inline-block rounded-md bg-[#FEF3C7] border border-[#F2A900]/55 px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#0F172A]'
          }
        >
          {code}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong
          key={`bold-${idx}`}
          className={variant === 'dark' ? 'font-bold text-[#0F172A]' : 'font-bold text-[#0F172A]'}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
  });
}

interface TheoryCardProps {
  badgeLabel: string;
  heading: string;
  explanation: string;
  analogy?: string;
  codeSnippet?: string;
}

export function TheoryCard({
  badgeLabel,
  heading,
  explanation,
  analogy,
  codeSnippet,
}: TheoryCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3.5">
        <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#0056D2]/20 text-[#0056D2] flex items-center justify-center shrink-0 mt-0.5">
          <BookOpen className="w-4 h-4" />
        </span>

        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0056D2]">
            {badgeLabel}
          </p>
          <h3 className="mt-0.5 text-base sm:text-[17px] font-extrabold text-[#0F172A] leading-snug">
            {heading}
          </h3>
        </div>
      </div>

      <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
        {renderInlineFormattedText(explanation, 'light')}
      </p>

      {analogy && (
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex items-start gap-3 text-xs text-[#334155]">
          <Lightbulb className="w-4 h-4 text-[#F2A900] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[#0F172A]">Analogy:</strong>{' '}
            {renderInlineFormattedText(analogy, 'light')}
          </p>
        </div>
      )}

      {codeSnippet && (
        <pre className="rounded-xl bg-[#FFFBEB] border border-[#0056D2]/30 text-[#0F172A] p-4 font-mono text-xs overflow-x-auto leading-relaxed">
          {codeSnippet}
        </pre>
      )}
    </article>
  );
}

interface ActivePracticeCardProps {
  taskLabel: string;
  instructions: string;
  iconVariant?: 'code' | 'lab' | 'capstone' | 'tryit';
  acceptanceCriteria?: string[];
  sandboxResults?: SandboxTestResult[] | null;
  totalChecks?: number;
  allPassed?: boolean;
  shortcutHint?: string;
  onFocusEditor?: () => void;
  focusEditorLabel?: string;
}

export function ActivePracticeCard({
  taskLabel,
  instructions,
  iconVariant = 'code',
  acceptanceCriteria = [],
  sandboxResults,
  totalChecks,
  allPassed = false,
  shortcutHint,
  onFocusEditor,
  focusEditorLabel,
}: ActivePracticeCardProps) {
  const Icon =
    iconVariant === 'capstone'
      ? Trophy
      : iconVariant === 'tryit'
        ? Zap
        : Target;

  return (
    <motion.div
      animate={
        allPassed
          ? {
              borderColor: 'rgba(242, 169, 0, 1)',
              boxShadow: '0 10px 28px rgba(242, 169, 0, 0.16)',
            }
          : {
              borderColor: 'rgba(0, 86, 210, 0.35)',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
            }
      }
      transition={SPRING_SNAPPY}
      className="rounded-2xl bg-white border-2 border-[#0056D2]/35 overflow-hidden"
    >
      {/* Top Action Header */}
      <div className="bg-[#EFF6FF] px-5 py-3 border-b border-[#0056D2]/15 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg bg-[#0056D2] text-white flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0056D2]">
              Active Practice
            </p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">{taskLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {allPassed && (
            <motion.span
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_MOMENTUM}
              className="inline-flex items-center gap-1 rounded-md bg-[#F2A900] text-[#0F172A] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
            >
              <Sparkles className="w-3 h-3" />
              <span>Passed</span>
            </motion.span>
          )}

          {totalChecks !== undefined && totalChecks > 0 && (
            <span className="text-[11px] font-bold text-[#334155] tabular-nums">
              {sandboxResults
                ? `${sandboxResults.filter((r) => r.passed).length}/${totalChecks} Checks Passing`
                : `${totalChecks} Automated Checks`}
            </span>
          )}

          {shortcutHint && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-1 font-mono text-[10px] font-semibold text-[#0056D2]">
              {shortcutHint}
            </span>
          )}
        </div>
      </div>

      {/* Highlighted Instructions & Acceptance Checklist */}
      <div className="p-5 space-y-4">
        <p className="text-sm sm:text-[15px] text-[#0F172A] font-medium leading-relaxed">
          {renderInlineFormattedText(instructions, 'light')}
        </p>

        {acceptanceCriteria.length > 0 && (
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0056D2]">
              {iconVariant === 'capstone' ? 'Final-project requirements' : 'Requirements to Pass'}
            </p>
            <ul className="space-y-2">
              {acceptanceCriteria.map((criterion, idx) => {
                const matchedResult = sandboxResults?.[idx];
                const isPassed = Boolean(matchedResult?.passed);
                return (
                  <motion.li
                    key={criterion}
                    animate={isPassed ? { x: [0, 3, 0] } : { x: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`flex items-start gap-2.5 text-xs leading-snug ${
                      isPassed ? 'text-[#0056D2] font-semibold' : 'text-[#334155]'
                    }`}
                  >
                    {isPassed ? (
                      <motion.span
                        initial={{ scale: 0.5, rotate: -14 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={SPRING_MOMENTUM}
                        className="shrink-0 mt-0.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#F2A900]" />
                      </motion.span>
                    ) : (
                      <span className="w-4 h-4 rounded-md bg-[#EFF6FF] border border-[#0056D2]/30 text-[#0056D2] font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                    )}
                    <span>{renderInlineFormattedText(criterion, 'light')}</span>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        )}

        {onFocusEditor && focusEditorLabel && (
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={onFocusEditor}
              className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
            >
              <span>{focusEditorLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
