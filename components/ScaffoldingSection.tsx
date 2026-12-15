'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ClipboardCheck, Code2, Layers, ShieldAlert } from 'lucide-react';
import { ScrollReveal, SPRING_CRITICALLY_DAMPED, SPRING_SNAPPY } from './FluidPrimitives';

interface ScaffoldingPreview {
  id: 'sandbox' | 'deliverable' | 'rubric';
  label: string;
  discipline: string;
  headline: string;
  description: string;
  stages: Array<{ step: string; title: string; output: string }>;
  sampleCheck: string;
}

const MODES: ScaffoldingPreview[] = [
  {
    id: 'sandbox',
    label: 'Coding practice workspace',
    discipline: 'Python · SQL · Machine Learning · Prompt Engineering',
    headline: 'Write real code in your browser, checked as you go',
    description:
      'Instead of watching syntax videos, you write Python functions, SQL queries, machine-learning scorers and safer prompts in a practice workspace in your browser, with automatic checks on your work.',
    stages: [
      {
        step: '01',
        title: 'Day-1 Hello World & Foundations',
        output: 'Learn what the language does, read a visual concept map, and run your first snippet',
      },
      {
        step: '06',
        title: 'Core Logic, Joins & Clean Data',
        output: 'Combine conditions, loops, aggregations, and prompt schemas piece by piece',
      },
      {
        step: '12',
        title: 'Integrated Production Project',
        output: 'Bring all 11 earlier pieces together into one graded final project',
      },
    ],
    sampleCheck: 'Automatic checks passed · Next lesson unlocked',
  },
  {
    id: 'deliverable',
    label: 'Design, IT & marketing exercises',
    discipline: 'UI/UX Design · IT Support · Digital & Social Growth',
    headline: 'Illustrated guides paired with hands-on exercises',
    description:
      'Design, IT and marketing courses start from the basics — colour contrast, IP addresses, advertising costs, content hooks — with examples you can run and worksheets you fill in.',
    stages: [
      {
        step: '01',
        title: 'Visual Concepts & Live Calculations',
        output: 'Understand the "why" with analogies, diagrams, and runnable JavaScript examples',
      },
      {
        step: '06',
        title: 'Applied Systems & Audits',
        output: 'Practice DNS isolation, 8pt grids, AIDA hooks, and UTM attribution rules',
      },
      {
        step: '12',
        title: 'Final project',
        output: 'Combine the 11 earlier pieces into finished work you can show people',
      },
    ],
    sampleCheck: 'Checks passed · Ready for the final project',
  },
  {
    id: 'rubric',
    label: 'Grading & certificate',
    discipline: '14 Courses · 3 Career Pathways · Pathway Diplomas',
    headline: 'From Lesson 1 to a verified certificate in 12 lessons',
    description:
      'Every course ends with a Lesson 12 final project graded against a published 100-point checklist. Pass with 80 or more and you earn a certificate with a checkable ID (PNG/PDF export included), plus a pathway diploma when you complete every course in a pathway.',
    stages: [
      {
        step: '04',
        title: 'Guide, common mistakes & quiz',
        output: 'Illustrated concept cards, wrong-vs-right examples, cheat sheets, and your own notes',
      },
      {
        step: '09',
        title: 'Pieces come together',
        output: 'Prior lessons snap directly into one cohesive working system',
      },
      {
        step: '12',
        title: 'Verified Credential',
        output: 'Certificate with a checkable ID, score transcript, and PNG/PDF export',
      },
    ],
    sampleCheck: 'Score 80/100 or more · Verified certificate issued',
  },
];

export function ScaffoldingSection() {
  const [selectedMode, setSelectedMode] = useState<'sandbox' | 'deliverable' | 'rubric'>('sandbox');
  const active = MODES.find((m) => m.id === selectedMode) ?? MODES[0];

  return (
    <section id="how-it-works" className="apex-section bg-white border-b border-slate-200">
      <div className="apex-container">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                How Apex Academy Works
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance">
                One piece at a time, lesson by lesson
              </h2>
              <p className="mt-3 text-base text-[#475569] leading-relaxed">
                Every course starts with the basics in Lesson 1 — with diagrams, plain-English guides,
                and runnable examples—until all 12 lessons click together into a full project.
              </p>
            </div>

            {/* Segmented Mode Switcher with Gliding Spring Pill */}
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#F1F5F9] border border-slate-200 shrink-0"
              role="tablist"
              aria-label="How lessons work"
            >
              {MODES.map((mode) => {
                const isSelected = mode.id === selectedMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedMode(mode.id)}
                    className={`tactile-press relative px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="scaffolding-mode-pill"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-lg bg-[#0056D2] shadow-[0_6px_16px_rgba(0,86,210,0.2)]"
                      />
                    )}
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Single-Elevation Workspace Preview Card with Smooth Material Cross-Fade */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING_SNAPPY}
            className="grid lg:grid-cols-12 gap-8 items-stretch"
          >
            <div className="lg:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-7 flex flex-col justify-between shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-bold text-[#0056D2]">
                  {active.id === 'sandbox' && <Code2 className="w-4 h-4 shrink-0" />}
                  {active.id === 'deliverable' && <ShieldAlert className="w-4 h-4 shrink-0" />}
                  {active.id === 'rubric' && <ClipboardCheck className="w-4 h-4 shrink-0" />}
                  <span>{active.discipline}</span>
                </div>
                <h3 className="mt-3 text-2xl font-bold tracking-[-0.015em] leading-snug text-[#0F172A]">
                  {active.headline}
                </h3>
                <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                  {active.description}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-200 flex items-center gap-2.5 text-xs font-semibold text-[#0F172A]">
                <CheckCircle2 className="w-4 h-4 text-[#0056D2] shrink-0" />
                <span>{active.sampleCheck}</span>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white text-[#0F172A] border border-slate-200 rounded-2xl p-7 flex flex-col justify-between shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <Layers className="w-4 h-4 text-[#0056D2]" />
                  <span>12-Lesson Progression Chain</span>
                </div>
                <span className="text-xs font-medium text-[#5B6B82]">
                  Sequential unlock · Zero passive skips
                </span>
              </div>

              <div className="my-6 space-y-5">
                {active.stages.map((stage) => (
                  <div
                    key={stage.step}
                    className="flex items-start gap-4 pb-5 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#0056D2]/20 text-[#0056D2] font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {stage.step}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-[#0F172A]">{stage.title}</h4>
                      <p className="mt-1 text-sm text-[#475569]">{stage.output}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#FEF3C7]/60 border border-[#F2A900]/30 px-4 py-3 text-xs text-[#0F172A] flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold">Lesson 12 · Final project</span>
                <span className="font-semibold text-[#0056D2]">
                  Unlocks Verified Certificate &amp; Counts Toward a Pathway Diploma
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
