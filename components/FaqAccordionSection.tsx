'use client';

import React, { useId, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSafeReducedMotion } from './FluidPrimitives';

export type FaqCategory = 'all' | 'curriculum' | 'grading' | 'certification' | 'guarantee';

export interface FaqItem {
  id: string;
  number: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

interface FaqAccordionSectionProps {
  courseTitle?: string;
  capstoneTitle?: string;
  moduleCount?: number;
  surfaceVariant?: 'daylight' | 'muted' | 'midnight' | 'deep';
}

const CATEGORY_TABS: Array<{ id: FaqCategory; label: string }> = [
  { id: 'all', label: 'All Questions' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'grading', label: 'Grading' },
  { id: 'certification', label: 'Certification' },
  { id: 'guarantee', label: 'Guarantee & Bonuses' },
];

export function FaqAccordionSection({
  courseTitle,
  capstoneTitle,
  moduleCount = 12,
  surfaceVariant = 'daylight',
}: FaqAccordionSectionProps) {
  const baseId = useId();
  const prefersReducedMotion = useSafeReducedMotion();
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openIds, setOpenIds] = useState<string[]>(['faq-scaffolding']);

  const faqItems: FaqItem[] = useMemo(() => {
    const coursePhrase = courseTitle ? `${courseTitle}` : 'every Apex Academy course';
    const capstonePhrase = capstoneTitle
      ? `"${capstoneTitle}"`
      : 'your final production capstone';

    return [
      {
        id: 'faq-scaffolding',
        number: '01',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: `How does Project-Based Incremental Scaffolding work across the ${moduleCount} lessons?`,
        answer: `Rather than passive video lectures, ${coursePhrase} unlocks ${moduleCount} sequential milestones where each module adds one working architectural layer onto the same evolving build. Lessons 01 through 11 verify live code or applied labs in your browser before Module ${moduleCount} brings every piece together into ${capstonePhrase}.`,
      },
      {
        id: 'faq-preview-unlock',
        number: '02',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: 'Can I test Lesson 01 in the sandbox before creating an account?',
        answer:
          'Yes. Lesson 01 on every course opens immediately in an interactive browser sandbox with zero sign-up or payment required. Creating a free learner account saves your milestone code across sessions and unlocks Modules 02 through 12 sequentially.',
      },
      {
        id: 'faq-grading-checks',
        number: '03',
        category: 'grading',
        categoryLabel: 'Grading',
        question: 'How are sandbox milestones and concept checks graded?',
        answer:
          'Each scaffolded lesson requires two verified checkpoints before advancing: automated sandbox test assertions against your submitted solution, plus a concept check verifying architectural reasoning. Hints and reference patterns remain available inside the workspace if your solution fails an assertion.',
      },
      {
        id: 'faq-capstone-rubric',
        number: '04',
        category: 'grading',
        categoryLabel: 'Grading',
        question: 'What rubric criteria must pass on Module 12 to earn credit?',
        answer: `Module ${moduleCount} evaluates ${capstonePhrase} against a transparent 100-point engineering rubric covering system correctness, edge-case resilience, code structure, and documentation clarity alongside a linkable deliverable summary. All prerequisite lessons must be verified before final capstone submission.`,
      },
      {
        id: 'faq-cert-minting',
        number: '05',
        category: 'certification',
        categoryLabel: 'Certification',
        question: 'What is included on an Apex Academy verified certificate?',
        answer:
          'Completing the capstone rubric mints a permanent credential bearing your registered name, course pathway, capstone title, earned rubric score, verified skill matrix, Apex Academic Board endorsement, and a unique verification code (for example, APEX-2026-PYTH-...). Certificates are printable and stored in your Portfolio & Certificates tab.',
      },
      {
        id: 'faq-cert-verification',
        number: '06',
        category: 'certification',
        categoryLabel: 'Certification',
        question: 'How do hiring managers or employers verify my credential?',
        answer:
          'Every issued certificate has a public verification ID checked through the Apex Academy Verification Lookup bar or shareable ?verify= link. Verification confirms your name, completed deliverables, rubric score, and issue date without exposing your private email address.',
      },
      {
        id: 'faq-ship-guarantee',
        number: '07',
        category: 'guarantee',
        categoryLabel: 'Guarantee',
        question: 'How do the 7-day free trial and 30-day Capstone Ship Guarantee work?',
        answer:
          'Start with a 7-day free Apex Plus trial ($0 due today) to explore all 14 courses and sandboxes. When you continue on Apex Plus ($49/mo or $299/yr), complete all 12 progressive milestones, and submit your Module 12 capstone brief within 30 days, you receive priority rubric coaching until you pass—or a full 100% refund.',
      },
      {
        id: 'faq-bonus-stack',
        number: '08',
        category: 'guarantee',
        categoryLabel: 'Bonuses',
        question: 'What bonus templates and checklists come included with Apex Plus?',
        answer:
          'Every Apex Plus membership or 7-day free trial includes three working accelerators directly inside your workspace and portfolio ($147 standalone value): a downloadable Capstone Case Study README Template (.md), the 100-Point Pre-Flight Rubric Self-Audit Checklist, and an Employer Verification & LinkedIn Share Kit.',
      },
      {
        id: 'faq-cohort-deadlines',
        number: '09',
        category: 'guarantee',
        categoryLabel: 'Flexibility',
        question: 'Do I lose access or miss deadlines if work gets busy?',
        answer:
          'Never. There are no expiring enrollment countdowns or rigid batch cutoffs. Every course is self-paced with 20–50 minute browser lessons, you can switch across all 14 courses anytime, and your saved code stays intact whenever you return.',
      },
      {
        id: 'faq-course-format',
        number: '10',
        category: 'curriculum',
        categoryLabel: 'Course Format',
        question: 'Why is every course exactly 12 lessons? What is a pathway?',
        answer:
          'By design: every course is a 12-milestone build — eleven guided lessons that each add one piece, then a graded capstone in Lesson 12 — so you always know where you are. Apex Academy has 14 courses grouped into 3 career pathways; complete every course in a pathway to earn its Pathway Diploma. Course durations shown on the site are the sum of the actual lesson times.',
      },
    ];
  }, [capstoneTitle, courseTitle, moduleCount]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return faqItems;
    return faqItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, faqItems]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const sectionBgClass =
    surfaceVariant === 'muted' || surfaceVariant === 'deep'
      ? 'bg-white'
      : 'bg-[#F8FAFC]';

  return (
    <section
      id="faq"
      aria-labelledby={`${baseId}-heading`}
      data-testid="landing-faq-section"
      className={`py-20 border-t border-slate-200 ${sectionBgClass}`}
    >
      <div className="max-w-[1200px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-start">
        {/* Left Context & Category Filter Column */}
        <div className="lg:col-span-4 min-w-0">
          <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
            Curriculum, Grading &amp; Credentials
          </p>
          <h2
            id={`${baseId}-heading`}
            className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0F172A] text-balance"
          >
            Frequently asked questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#475569] leading-relaxed">
            Clear answers on how incremental lessons progress, how automated and rubric grading
            work, and how employers verify your final certificate.
          </p>

          <div
            className="mt-6 inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-slate-200"
            role="tablist"
            aria-label="Filter FAQ topics"
          >
            {CATEGORY_TABS.map((tab) => {
              const selected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#0056D2] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Crisp White Accordion Surface */}
        <div className="lg:col-span-8 min-w-0">
          <div className="rounded-2xl bg-white text-[#0F172A] border border-slate-200 divide-y divide-slate-200 overflow-hidden shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
            {filteredItems.map((item) => {
              const isOpen = openIds.includes(item.id);
              const triggerId = `${baseId}-trigger-${item.id}`;
              const panelId = `${baseId}-panel-${item.id}`;

              return (
                <div key={item.id} className="bg-white">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0056D2]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#0056D2] font-semibold">
                        <span className="font-mono tabular-nums text-[#64748B]">
                          {item.number}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span>{item.categoryLabel}</span>
                      </div>
                      <span className="mt-1.5 block text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug">
                        {item.question}
                      </span>
                    </div>

                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 text-[#0056D2] shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="px-6 pb-5 pt-0.5 text-sm text-[#475569] leading-relaxed"
                      >
                        <p>{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
