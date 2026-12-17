import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_OG_IMAGE, getSiteBaseUrl } from '@/lib/seo';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

const DESCRIPTION =
  'Five genuinely free AI courses from Google, OpenAI, Anthropic, IBM and Coddy — what badge or certificate each really gives, how long it takes, and which to take first. Checked on official provider pages.';

export const metadata: Metadata = {
  title: 'Free AI Certificates & Badges: 5 Courses Worth Taking',
  description: DESCRIPTION,
  alternates: { canonical: '/free-ai-certificates' },
  openGraph: {
    title: 'Free AI Certificates & Badges: 5 Courses Worth Taking | Apex Academy',
    description: DESCRIPTION,
    url: '/free-ai-certificates',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free AI Certificates & Badges: 5 Courses Worth Taking | Apex Academy',
    description: DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

interface ExternalCourse {
  rank: string;
  provider: string;
  title: string;
  url: string;
  duration: string;
  cost: string;
  credential: string;
  bestFor: string;
  honestNote: string;
}

const COURSES: ExternalCourse[] = [
  {
    rank: 'Start here',
    provider: 'Google Skills',
    title: 'Introduction to Generative AI',
    url: 'https://www.skills.google/course_templates/536',
    duration: 'About 45 minutes',
    cost: 'Free',
    credential: 'Completion badge from Google Skills',
    bestFor:
      'A first, no-code explanation of what generative AI is, how it differs from traditional machine learning, and where Google tools fit.',
    honestNote:
      'This is a badge, not a professional certification. It proves you finished an introductory course — useful as a starting signal, not as job qualification on its own.',
  },
  {
    rank: 'Most practical first step',
    provider: 'OpenAI Academy',
    title: 'AI Foundations',
    url: 'https://academy.openai.com/public/courses',
    duration: '60–75 minutes (OpenAI estimate)',
    cost: 'Free with a ChatGPT account',
    credential: 'OpenAI Academy course badge (assessment pass at 80% or higher)',
    bestFor:
      'Everyday ChatGPT use: clearer prompts, adding context, reviewing outputs, and using AI responsibly at work.',
    honestNote:
      'OpenAI says plainly that Academy badges and certificates of completion are not certifications. A pathway certificate of completion needs every course in an eligible pathway, not this course alone.',
  },
  {
    rank: 'Deepest thinking',
    provider: 'Anthropic — Claude Academy',
    title: 'AI Fluency: Framework and Foundations',
    url: 'https://academy.claude.com/courses/ai-fluency-framework-foundations',
    duration: 'About 4 hours, 14 lessons',
    cost: 'Free',
    credential: 'Completion badge after the final assessment',
    bestFor:
      'Learning how to work with any AI assistant well: delegation, description, discernment and diligence — the 4D framework co-created with educators.',
    honestNote:
      'The longest course on this page, and the least about prompt tricks. The badge records completion and assessment; it is not a proctored Anthropic certification exam.',
  },
  {
    rank: 'Prompting techniques',
    provider: 'IBM Skills Network on Cognitive Class',
    title: 'Prompt Engineering for Everyone',
    url: 'https://cognitiveclass.ai/courses/prompt-engineering-for-everyone',
    duration: 'About 5 hours',
    cost: 'Free on Cognitive Class',
    credential: 'Certificate of completion (Cognitive Class, powered by IBM Skills Network)',
    bestFor:
      'Named prompting patterns with labs and quizzes: persona, interview, chain-of-thought and tree-of-thought, plus IBM watsonx Prompt Lab. No technical background required.',
    honestNote:
      'Take it on Cognitive Class for the free route. A similarly named IBM course on Coursera follows Coursera pricing for its certificate — check which site you are on before enrolling.',
  },
  {
    rank: 'Hands-on practice',
    provider: 'Coddy',
    title: 'AI Prompts',
    url: 'https://coddy.tech/certification/prompts',
    duration: 'A few hours per section, at your pace',
    cost: 'Free',
    credential: 'Verifiable certificate of completion for each finished section',
    bestFor:
      'Practising prompting through interactive lessons and challenges instead of only watching videos, across three sections from fundamentals to AI decisions.',
    honestNote:
      'Coddy itself says this is not an industry certification or accredited qualification. Its value is verifiable completed practice you can share.',
  },
];

export default function FreeAiCertificatesPage() {
  const base = getSiteBaseUrl();
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Free AI courses with a badge or certificate',
    description: DESCRIPTION,
    url: `${base}/free-ai-certificates`,
    itemListElement: COURSES.map((course, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: `${course.provider}: ${course.title}`,
      url: course.url,
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFEF9] text-[#0F172A] overflow-x-clip">
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="mx-auto max-w-[960px] px-5 pt-12 pb-8 sm:px-6 sm:pt-16">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B45309]">
            Free resources · Checked 17 December 2026
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-[#00153D] sm:text-5xl">
            5 free AI courses with a badge or certificate — honestly labelled
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-700 sm:text-lg">
            Short social posts call all of these “free AI certificates”. The
            truth is more useful: some give a completion badge, some a
            certificate of completion, and none is a proctored professional
            certification. We checked each provider’s own page so you know
            exactly what you get, how long it takes, and which one to take
            first.
          </p>
          <p className="mt-4 max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-slate-800">
            These courses belong to Google, OpenAI, Anthropic, IBM Skills
            Network and Coddy. Apex Academy does not issue, endorse or mark
            them, and providers can change prices, durations and credential
            rules — always confirm on the official page before you enrol.
          </p>
        </section>

        <section
          aria-label="Which free AI course to take first"
          className="mx-auto max-w-[960px] px-5 pb-4 sm:px-6"
        >
          <div className="rounded-3xl bg-[#00153D] px-6 py-7 text-white sm:px-8">
            <h2 className="text-xl font-bold sm:text-2xl">Which one first?</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-white/90 sm:grid-cols-2">
              <li>
                <strong className="text-[#FFE264]">45 spare minutes?</strong>{' '}
                Google’s introduction for the concepts.
              </li>
              <li>
                <strong className="text-[#FFE264]">Use ChatGPT at work?</strong>{' '}
                OpenAI AI Foundations for practical habits.
              </li>
              <li>
                <strong className="text-[#FFE264]">Want judgement, not tricks?</strong>{' '}
                Anthropic AI Fluency, in two or three sittings.
              </li>
              <li>
                <strong className="text-[#FFE264]">Want prompting depth?</strong>{' '}
                IBM for techniques, then Coddy for graded practice.
              </li>
            </ul>
          </div>
        </section>

        <section
          aria-label="Free AI courses compared"
          className="mx-auto grid max-w-[960px] gap-5 px-5 py-8 sm:px-6"
        >
          {COURSES.map((course) => (
            <article
              key={course.title}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_10px_35px_rgba(0,21,61,0.06)] sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#F2A900]/15 px-3 py-1 text-xs font-bold text-[#92400E]">
                  {course.rank}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {course.provider} · External course
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#00153D]">
                {course.title}
              </h2>
              <p className="mt-3 leading-relaxed text-slate-700">{course.bestFor}</p>

              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-2xl bg-[#F8FAFC] px-4 py-3">
                  <dt className="font-bold text-[#00153D]">Time</dt>
                  <dd className="mt-1 text-slate-700">{course.duration}</dd>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] px-4 py-3">
                  <dt className="font-bold text-[#00153D]">Cost</dt>
                  <dd className="mt-1 text-slate-700">{course.cost}</dd>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] px-4 py-3">
                  <dt className="font-bold text-[#00153D]">You earn</dt>
                  <dd className="mt-1 text-slate-700">{course.credential}</dd>
                </div>
              </dl>

              <p className="mt-4 border-l-4 border-[#F2A900] pl-4 text-sm leading-relaxed text-slate-700">
                <strong className="text-[#00153D]">Honest note:</strong>{' '}
                {course.honestNote}
              </p>

              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#00153D] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00337A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A900]"
              >
                Visit the official {course.provider} page ↗
              </a>
            </article>
          ))}
        </section>

        <section className="mx-auto max-w-[960px] px-5 pb-16 sm:px-6">
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-8 sm:px-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#00153D]">
              A badge shows you watched. A build shows you can do it.
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-700">
              Take the free courses above — they are genuinely useful. Then,
              when you want proof of skill, build something and get it checked
              against a published scoring checklist. Apex Academy Lesson 1 is
              free with no sign-up, so you can judge the teaching before
              paying anything.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/courses/python-programming-mastery/lesson/1"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#F2A900] px-6 py-3 text-sm font-extrabold text-[#00153D] transition hover:bg-[#FFBE2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00153D]"
              >
                Try Lesson 1 free — no sign-up
              </Link>
              <Link
                href="/courses"
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-[#00153D] transition hover:border-[#00153D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2A900]"
              >
                Browse all 14 Apex courses
              </Link>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              Apex Academy — Build, don’t watch. Graded capstones in tech,
              data &amp; design. External course details checked on official
              provider pages on 17 December 2026.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
