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
  { id: 'guarantee', label: 'Guarantee & Templates' },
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
          'Yes. Lesson 1 on every course opens immediately in an interactive browser sandbox with no sign-up or payment. Your Lesson 1 work is kept in this browser only until you create a free account, which moves it into your account and unlocks Lessons 2–3 free. Lessons 4–12 and the graded capstone are part of Apex Plus.',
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
        answer: `Lesson ${moduleCount} evaluates ${capstonePhrase} against a published 100-point rubric covering system correctness, edge-case resilience, code structure, and documentation clarity. You need at least 80/100 to pass and earn the certificate. All prerequisite lessons must be verified before final capstone submission, and the homepage shows a clearly labelled sample capstone with its rubric scoresheet so you can see the standard first.`,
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
          'Start with a 7-day free Apex Plus trial (nothing due today) to explore all 14 courses and sandboxes, and cancel anytime. If you continue on Apex Plus, complete all 12 milestones, and submit your Lesson 12 capstone brief within 30 days of purchase, you receive priority rubric coaching until you pass at 80/100 or above—or a full 100% refund — email hello.apexacademyofficial@gmail.com to claim it. If it is not for you, Lesson 1 stays free with no signup, and Lessons 2–3 stay free with a free account. Current prices are on the pricing page.',
      },
      {
        id: 'faq-bonus-stack',
        number: '08',
        category: 'guarantee',
        categoryLabel: 'Templates',
        question: 'What templates and checklists come included with Apex Plus?',
        answer:
          'Every Apex Plus membership or 7-day free trial includes three templates inside your workspace and portfolio: a downloadable Capstone Case Study README Template (.md), the 100-Point Pre-Flight Rubric Self-Audit Checklist, and an Employer Verification & LinkedIn Share Kit.',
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
          'By design: every course is a 12-milestone build — eleven guided lessons that each add one piece, then a graded capstone in Lesson 12 — so you always know where you are. Apex Academy has 14 courses grouped into 3 career pathways; complete every course in a pathway to earn its Pathway Diploma. Course durations shown on the site are the sum of the actual lesson times (lessons run 20–50 minutes each).',
      },
      {
        id: 'faq-what-you-build',
        number: '11',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: 'What will I actually build?',
        answer:
          'One concrete artefact per course, named on every course page before you pay — for example, the Python course ships a Smart Personal Expense & CLI Operations Assistant, and the SQL course ships a SaaS Revenue, Retention & Executive Warehouse. Lessons 1–11 each add one working piece, and Lesson 12 assembles them into the graded capstone. The homepage sample capstone shows the brief, the finished artefact, and the rubric scoresheet.',
      },
      {
        id: 'faq-starting-level',
        number: '12',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: 'What level do I need to start?',
        answer:
          'Foundational courses (8 of the 14) start from first principles with no prior experience assumed. Intermediate courses (6 of the 14) build on basics and say so on the course card. Either way, Lesson 1 is free with no signup, so you can check the level yourself before creating an account.',
      },
      {
        id: 'faq-getting-help',
        number: '13',
        category: 'guarantee',
        categoryLabel: 'Support',
        question: "How do I get help when I'm stuck?",
        answer:
          'Inside each lesson you get hints, a reference pattern, and concept checks that explain why an answer failed. For anything else, email hello.apexacademyofficial@gmail.com and include the course and lesson number so we can find the exact step you are on.',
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
            Clear answers on what you will build, how grading works, how employers verify your
            certificate, and how the trial and guarantee work. Still stuck? Email{' '}
            <a
              href="mailto:hello.apexacademyofficial@gmail.com"
              className="font-semibold text-[#0056D2] hover:underline break-all"
            >
              hello.apexacademyofficial@gmail.com
            </a>
            .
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
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                        <span className="font-mono tabular-nums text-[#5B6B82]">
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
