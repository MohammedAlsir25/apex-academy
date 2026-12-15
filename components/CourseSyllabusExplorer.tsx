'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock, Code2, Play, Puzzle } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import { lessonOnePath } from '@/lib/routes';
import { InlineMarkdown } from './InlineMarkdown';

function lessonAccessLabel(idx: number): string {
  if (idx === 0) return 'Free · no sign-up';
  if (idx < 3) return 'Free with an account';
  return 'Paid';
}

export interface SyllabusModuleSummary {
  id: string;
  number: string;
  title: string;
  scaffoldingStage: string;
  durationMinutes: number;
  lessonSummary: string;
}

export interface LessonOnePreviewSnapshot {
  deliverableTitle: string;
  puzzlePiece?: string;
  tryItMission?: string;
  starterCode?: string;
  runtime?: string;
}

interface CourseSyllabusExplorerProps {
  courseId: string;
  modules: SyllabusModuleSummary[];
  lessonOnePreview: LessonOnePreviewSnapshot;
}

type PhaseFilter = 'all' | 'phase1' | 'phase2' | 'phase3';

const PHASE_TABS: Array<{ id: PhaseFilter; label: string }> = [
  { id: 'all', label: 'All Lessons' },
  { id: 'phase1', label: 'Phase 1 · Foundations (01–04)' },
  { id: 'phase2', label: 'Phase 2 · Core Systems (05–08)' },
  { id: 'phase3', label: 'Phase 3 · Final project (09–12)' },
];

export function CourseSyllabusExplorer({
  courseId,
  modules,
  lessonOnePreview,
}: CourseSyllabusExplorerProps) {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');

  const indexedModules = useMemo(
    () => modules.map((mod, idx) => ({ mod, idx })),
    [modules]
  );

  const visibleModules = useMemo(() => {
    if (phaseFilter === 'phase1') return indexedModules.slice(0, 4);
    if (phaseFilter === 'phase2') return indexedModules.slice(4, 8);
    if (phaseFilter === 'phase3') return indexedModules.slice(8);
    return indexedModules;
  }, [indexedModules, phaseFilter]);

  const codePreviewSnippet = useMemo(() => {
    if (!lessonOnePreview.starterCode) return null;
    const lines = lessonOnePreview.starterCode.split('\n').slice(0, 7);
    return lines.join('\n');
  }, [lessonOnePreview.starterCode]);

  return (
    <div className="space-y-8">
      {/* Inside Lesson 01 Free Interactive Preview Card */}
      <div className="rounded-2xl bg-[#EFF6FF] border border-[#0056D2]/20 p-5 sm:p-6 grid lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#0056D2]">
            <Puzzle className="w-4 h-4 text-[#F2A900] shrink-0" />
            <span>Inside Lesson 01 · Free Interactive Preview</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
            <InlineMarkdown text={lessonOnePreview.deliverableTitle} />
          </h3>
          {lessonOnePreview.puzzlePiece && (
            <p className="text-xs sm:text-sm font-medium text-[#334155] leading-relaxed">
              <InlineMarkdown text={lessonOnePreview.puzzlePiece} />
            </p>
          )}
          {lessonOnePreview.tryItMission && (
            <p className="text-xs text-[#475569] leading-relaxed">
              <strong className="text-[#0F172A]">Hands-On Mission:</strong>{' '}
              <InlineMarkdown text={lessonOnePreview.tryItMission} />
            </p>
          )}
          <div className="pt-1">
            <Link
              href={lessonOnePath(getCourseSummaryById(courseId)?.slug ?? courseId)}
              className="tactile-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0041A3] text-white text-xs font-bold whitespace-nowrap shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Launch Lesson 01 Free in Browser</span>
            </Link>
          </div>
        </div>

        {codePreviewSnippet && (
          <div className="lg:col-span-5 rounded-xl bg-[#FFFBEB] border-2 border-[#0056D2]/30 p-4 text-[#0F172A] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#0056D2]">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" />
                <span>Lesson 1 starter code</span>
              </span>
              <span className="font-mono uppercase text-[#92400E]">
                {lessonOnePreview.runtime ?? 'browser'}
              </span>
            </div>
            <pre className="rounded-lg bg-[#FFFDF7] border border-[#0056D2]/20 p-2.5 font-mono text-[11px] text-[#0F172A] overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-36">
              {codePreviewSnippet}
            </pre>
          </div>
        )}
      </div>

      {/* Phase-Grouped Filter Controls */}
      <div
        role="tablist"
        aria-label="Filter syllabus by course phase"
        className="flex flex-wrap items-center gap-2"
      >
        {PHASE_TABS.map((tab) => {
          const isActive = phaseFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setPhaseFilter(tab.id)}
              className={`tactile-press min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isActive
                  ? 'bg-[#0056D2] border-[#0056D2] text-white shadow-xs'
                  : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:text-[#0F172A] hover:border-[#0056D2]/40'
              }`}
            >
              {tab.id === 'all' ? `All ${modules.length} Lessons` : tab.label}
            </button>
          );
        })}
      </div>

      {/* Filtered Syllabus Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {visibleModules.map(({ mod, idx }) => (
          <div
            key={mod.id}
            className="h-full rounded-2xl bg-[#F8FAFC] text-[#0F172A] p-5 border border-slate-200 hover:border-[#0056D2]/35 transition-colors flex items-start gap-4"
          >
            <span
              className={`w-9 h-9 rounded-xl font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                idx === 0
                  ? 'bg-[#F2A900] text-[#0F172A]'
                  : 'bg-[#EFF6FF] text-[#0056D2] border border-[#0056D2]/15'
              }`}
            >
              {mod.number}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                  {mod.scaffoldingStage}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6B82] tabular-nums">
                  <Clock className="w-3 h-3" />
                  {mod.durationMinutes} min
                </span>
              </div>
              <h3 className="mt-1 text-base font-extrabold text-[#0F172A]">
                <InlineMarkdown text={mod.title} />
              </h3>
              <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                <InlineMarkdown text={mod.lessonSummary} />
              </p>
              <p className="mt-2">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    idx < 3
                      ? 'bg-[#EFF6FF] border border-[#0056D2]/25 text-[#0056D2]'
                      : 'bg-white border border-slate-300 text-[#475569]'
                  }`}
                >
                  {lessonAccessLabel(idx)}
                </span>
              </p>
              {idx === 0 && (
                <Link
                  href={lessonOnePath(getCourseSummaryById(courseId)?.slug ?? courseId)}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
                >
                  <Play className="w-3 h-3 fill-[#F2A900] text-[#F2A900]" />
                  <span>Open Free Interactive Preview</span>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
