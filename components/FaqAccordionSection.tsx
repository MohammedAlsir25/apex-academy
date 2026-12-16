'use client';

import React, { useId, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSafeReducedMotion } from './FluidPrimitives';
import { LEVEL_DESCRIPTIONS } from '@/lib/course-metrics';
import { PRICING_PLANS, formatPlanPrice } from '@/lib/pricing';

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
  /** SQL capstone: queries are executed and checked automatically. */
  executionMarked?: boolean;
}

const CATEGORY_TABS: Array<{ id: FaqCategory; label: string }> = [
  { id: 'all', label: 'All Questions' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'grading', label: 'Grading' },
  { id: 'certification', label: 'Certification' },
  { id: 'guarantee', label: 'Coaching Promise & Templates' },
];

export function FaqAccordionSection({
  courseTitle,
  capstoneTitle,
  moduleCount = 12,
  surfaceVariant = 'daylight',
  executionMarked = false,
}: FaqAccordionSectionProps) {
  const baseId = useId();
  const prefersReducedMotion = useSafeReducedMotion();
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openIds, setOpenIds] = useState<string[]>(['faq-scaffolding']);

  const faqItems: FaqItem[] = useMemo(() => {
    const coursePhrase = courseTitle ? `${courseTitle}` : 'every Apex Academy course';
    const capstonePhrase = capstoneTitle
      ? `"${capstoneTitle}"`
      : 'your finished project';

    return [
      {
        id: 'faq-scaffolding',
        number: '01',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: `How do the ${moduleCount} lessons work?`,
        answer: `There are no video lectures to sit through. In ${coursePhrase}, each of Lessons 1–11 adds one working piece to the same project, with exercises you do in your browser. In Lesson ${moduleCount} you bring every piece together into ${capstonePhrase} ${executionMarked ? 'and submit it for marking — your queries are executed and checked against the published rubric' : 'and assess it by structured self-check against the published rubric'}.`,
      },
      {
        id: 'faq-preview-unlock',
        number: '02',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: 'What is free, what does it cost, and do I need an account?',
        answer: `Lesson 1 of every course is free with no sign-up and no payment, and runs in a practice workspace in your browser. Lessons 2–3 are free with a free account. Lessons 4–12, including the final project (${executionMarked ? 'execution-marked' : 'structured self-check'}) and certificate, are paid: ${formatPlanPrice(PRICING_PLANS.single_course, 'AED')} (${formatPlanPrice(PRICING_PLANS.single_course, 'USD')}) one-time for one course for life, or Apex Plus at ${formatPlanPrice(PRICING_PLANS.pro_monthly, 'AED')} for 31 days (${formatPlanPrice(PRICING_PLANS.pro_monthly, 'USD')} for 31 days) or ${formatPlanPrice(PRICING_PLANS.pro_annual, 'AED')} for 366 days (${formatPlanPrice(PRICING_PLANS.pro_annual, 'USD')} for 366 days) for all 14 courses. These are Founding Cohort prices for the first 100 paying students or until 31 March 2027, whichever comes first; founding students keep their founding price on renewal for 12 months, after which Apex Plus rises to 179 AED ($49) for 31 days or 1,099 AED ($299) for 366 days. Start with a 7-day free trial (free account, no card upfront); it simply expires with no charge, and paid access does not auto-renew. The price is shown on every course page. Your Lesson 1 work is kept in this browser only until you create a free account, which moves it into your account.`, 
      },
      {
        id: 'faq-grading-checks',
        number: '03',
        category: 'grading',
        categoryLabel: 'Grading',
        question: 'How is my work checked in each lesson?',
        answer:
          'Many lessons run automatic checks on your work in the browser, and lessons include a short concept check (a question about the idea you just used). Hints are available in the lesson if a check fails. Some lessons are guided worksheets instead of code.',
      },
      {
        id: 'faq-capstone-rubric',
        number: '04',
        category: 'grading',
        categoryLabel: 'Grading',
        question: executionMarked ? 'How is the final project (Lesson 12) marked?' : 'How is the final project (Lesson 12) assessed?',
        answer: executionMarked
          ? `Lesson ${moduleCount} is marked by executing your four queries against the seeded capstone tables and checking the results against a published 100-point rubric — zero-order customers surfaced, refunds excluded, regional totals reconciled, leaderboard ties broken deterministically. Your brief is checked for the required reconciliation. There is no human examiner; the standard is the published rubric and labelled sample, inspectable before you pay. You need 80/100 or more, with at least half marks in each core criterion, to pass and earn the certificate.`
          : `Lesson ${moduleCount} is assessed by a structured self-check against a published 100-point rubric — criteria covering whether it works, how it handles edge cases, how it is structured, and how clearly you explain it. You submit your artefact pack and brief, then score your work criterion by criterion against the observable standard. There is no human examiner, so score honestly: the certificate records the score you declare. You need 80/100 or more, with at least half marks in each core criterion, to pass and earn the certificate. Each course page publishes that course's own rubric with a clearly labelled sample scoresheet, and the homepage shows a sample final project, so you can see the standard before you pay.`,
      },
      {
        id: 'faq-cert-minting',
        number: '05',
        category: 'certification',
        categoryLabel: 'Certification',
        question: 'What is included on an Apex Academy verified certificate?',
        answer:
          'Passing the final project earns a certificate with your name, the course and pathway, your final-project title, your score, the skills covered, and a unique ID (for example, APEX-2026-PYTH-...) that anyone can look up on this site. Certificates are printable and stored in your Portfolio & Certificates tab. It records that you passed our final-project checklist; it is not a university degree or a government-accredited qualification.',
      },
      {
        id: 'faq-cert-verification',
        number: '06',
        category: 'certification',
        categoryLabel: 'Certification',
        question: 'How can someone check my certificate is real?',
        answer:
          'Every certificate has a unique ID and a shareable check link. Anyone with the ID or link can look it up free on this site (no account or pass needed) and see your name, course, score and issue date — without seeing your private email address. The lookup confirms the record exists in our system; sample IDs are labelled as samples and are not issued certificates.',
      },
      {
        id: 'faq-ship-guarantee',
        number: '07',
        category: 'guarantee',
        categoryLabel: 'Coaching promise',
        question: 'How do the 7-day free trial and the 30-day final-project coaching promise (conditions apply) work?',
        answer:
          `Apex Plus starts with a 7-day free trial covering Lessons 4–12 in all 14 courses. It needs a free account but no card upfront, and it simply expires after 7 days — you are not charged automatically and there is nothing to cancel. Paid plans are a single Ziina payment and nothing auto-renews (Monthly 31 days, Annual 366 days, Single Course and Pathway lifetime). No tax or fee is added in our checkout, so the total is the price shown; we do not state whether VAT is included. No refund policy is published. The 30-day final-project coaching promise: if you pay, complete all 12 lessons and submit your Lesson 12 final project within 30 days of paying, but ${executionMarked ? 'you score below the 80/100 pass mark when your queries are executed and checked' : 'your structured self-check scores below the 80/100 pass mark'}, email hello.apexacademyofficial@gmail.com and we reply by email with specific feedback on the criteria you ${executionMarked ? 'missed' : 'marked down'}, so you can revise and resubmit. It is coaching only — it does not include a refund. Either way, Lesson 1 stays free with no sign-up and Lessons 2–3 stay free with a free account. Prices are shown on every course page and on the pricing page.`,
      },
      {
        id: 'faq-bonus-stack',
        number: '08',
        category: 'guarantee',
        categoryLabel: 'Templates',
        question: 'What templates and checklists come included with Apex Plus?',
        answer:
          'Paid plans and the 7-day free trial include three templates: a final-project case study template you can download, a pre-submission checklist for the 100-point scoring, and a certificate share kit with a ready-to-paste LinkedIn post.',
      },
      {
        id: 'faq-cohort-deadlines',
        number: '09',
        category: 'guarantee',
        categoryLabel: 'Flexibility',
        question: 'Do I lose access or miss deadlines if work gets busy?',
        answer:
          'No. There are no deadlines or start dates to miss. Every course is self-paced, lessons take about 20–50 minutes each, and your saved work is there when you return.',
      },
      {
        id: 'faq-course-format',
        number: '10',
        category: 'curriculum',
        categoryLabel: 'Course Format',
        question: 'Why is every course exactly 12 lessons? What is a pathway?',
        answer:
          'So every course has the same clear shape: Lessons 1–11 each add one piece of a real project, and Lesson 12 is the final project, assessed by structured self-check against the published rubric. A pathway is a group of related courses — there are 14 courses in 3 pathways — and completing every course in a pathway earns its diploma. Lessons run about 20–50 minutes each, and course durations are the sum of the lesson times.',
      },
      {
        id: 'faq-what-you-build',
        number: '11',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: 'What will I actually build?',
        answer:
          'One finished project per course, named on every course page before you pay — for example, Python builds a Smart Personal Expense & CLI Operations Assistant, and SQL builds a SaaS Revenue, Retention & Executive Warehouse. Lessons 1–11 each add one working piece, and in Lesson 12 you finish and submit the project for grading. The homepage sample shows the brief, a finished example, and its scoring sheet.',
      },
      {
        id: 'faq-starting-level',
        number: '12',
        category: 'curriculum',
        categoryLabel: 'Curriculum',
        question: 'What level do I need to start?',
        answer:
          `Beginner courses (8 of the 14): ${LEVEL_DESCRIPTIONS.Beginner} Intermediate courses (6 of the 14): ${LEVEL_DESCRIPTIONS.Intermediate} No specific prerequisite course is required for either level, and the level is shown on every course card and course page. Either way, Lesson 1 is free with no sign-up, so you can check the level yourself first.`, 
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
  }, [capstoneTitle, courseTitle, moduleCount, executionMarked]);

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
      className={`apex-section border-t border-slate-200 ${sectionBgClass}`}
    >
      <div className="apex-container grid lg:grid-cols-12 gap-8 items-start">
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
            certificate, and how the trial and coaching promise work. Still stuck? Email{' '}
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
            role="group"
            aria-label="Filter FAQ topics"
          >
            {CATEGORY_TABS.map((tab) => {
              const selected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={selected}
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
