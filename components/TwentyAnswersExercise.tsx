'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { COURSE_CATALOG, TRACK_FILTERS } from '@/lib/catalog-index';
import type { DisciplineTrack } from '@/lib/curriculum-types';
import {
  TWENTY_ANSWERS_HINTS,
  TWENTY_ANSWERS_TIMEFRAMES,
  TWENTY_ANSWERS_TOTAL,
  buildTwentyAnswersPlanMarkdown,
  clearTwentyAnswersDraft,
  countFilledAnswers,
  emptyTwentyAnswersDraft,
  encouragementForCount,
  getTwentyAnswersCourse,
  loadTwentyAnswersDraft,
  roleTitleForCourse,
  saveTwentyAnswersDraft,
  trackTwentyAnswersEvent,
  twentyAnswersQuestion,
  type TwentyAnswersDraft,
} from '@/lib/twenty-answers';
import { LEVEL_DESCRIPTIONS } from '@/lib/course-metrics';
import { FREE_TIER_SUMMARY, PRICING_PLANS, formatPlanPrice } from '@/lib/pricing';
import { InlineMarkdown } from './InlineMarkdown';

/**
 * APEX-27/28: the "20 Answers" exercise. One question, answered 20 ways in
 * the visitor's own words — hints are categories only, nothing is
 * auto-written. Draft persists in localStorage; results recommend the real
 * course matched to the chosen target role and link into its free Lesson 1
 * via the free Lesson 1 route (`/courses/<slug>/lesson/1`).
 */

interface TwentyAnswersExerciseProps {
  initialCourseId?: string | null;
  initialTrack?: string | null;
}

const PATHWAYS = TRACK_FILTERS.filter(
  (track): track is DisciplineTrack => track !== 'All Pathways'
);

export function TwentyAnswersExercise({
  initialCourseId = null,
  initialTrack = null,
}: TwentyAnswersExerciseProps) {
  // Hydration-safe mount flag (same pattern as FluidPrimitives): false
  // during SSR/first paint, true after mount, when localStorage is readable.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  // Restore the saved draft once mounted. A deep-linked course only
  // pre-selects when there is no saved work to protect.
  const initialDraft = useMemo<TwentyAnswersDraft>(() => {
    if (!hydrated) return emptyTwentyAnswersDraft();
    const saved = loadTwentyAnswersDraft();
    if (saved && (countFilledAnswers(saved.answers) > 0 || saved.courseId)) {
      return saved;
    }
    if (initialCourseId && getTwentyAnswersCourse(initialCourseId)) {
      return { ...emptyTwentyAnswersDraft(), courseId: initialCourseId };
    }
    return emptyTwentyAnswersDraft();
  }, [hydrated, initialCourseId]);
  const [draftOverride, setDraftOverride] = useState<TwentyAnswersDraft | null>(
    null
  );
  const draft = draftOverride ?? initialDraft;
  const setDraft = (
    next:
      | TwentyAnswersDraft
      | ((prev: TwentyAnswersDraft) => TwentyAnswersDraft)
  ) =>
    setDraftOverride((prev) => {
      const current = prev ?? initialDraft;
      return typeof next === 'function' ? next(current) : next;
    });
  const resumed =
    draftOverride === null && countFilledAnswers(initialDraft.answers) > 0;
  const [openHint, setOpenHint] = useState<string | null>(null);
  const [roleQuery, setRoleQuery] = useState('');
  const [exported, setExported] = useState(false);
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Only persist once the visitor has actually changed something, so a
    // mere page view (or deep-link pre-select) creates no saved draft.
    if (hydrated && draftOverride !== null) saveTwentyAnswersDraft(draft);
  }, [draft, draftOverride, hydrated]);

  const course = getTwentyAnswersCourse(draft.courseId);
  const filled = countFilledAnswers(draft.answers);
  const complete = filled === TWENTY_ANSWERS_TOTAL;

  const fireOnce = (key: string, fire: () => void) => {
    if (firedRef.current.has(key)) return;
    firedRef.current.add(key);
    fire();
  };

  useEffect(() => {
    if (!hydrated) return;
    if (filled >= 10) {
      fireOnce('answer10', () =>
        trackTwentyAnswersEvent('twenty_answers_answer_10', {
          courseId: draft.courseId,
        })
      );
    }
    if (complete) {
      fireOnce('completed20', () =>
        trackTwentyAnswersEvent('twenty_answers_completed_20', {
          courseId: draft.courseId,
          timeframeMonths: draft.timeframeMonths,
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filled, complete, hydrated]);

  const update = (patch: Partial<TwentyAnswersDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const setAnswer = (index: number, value: string) =>
    setDraft((prev) => {
      const answers = [...prev.answers];
      answers[index] = value;
      return {
        ...prev,
        answers,
        // Editing the chosen answer away un-chooses it.
        chosenIndex:
          prev.chosenIndex === index && value.trim().length === 0
            ? null
            : prev.chosenIndex,
      };
    });

  const startOver = () => {
    clearTwentyAnswersDraft();
    firedRef.current.clear();
    setExported(false);
    setDraft(emptyTwentyAnswersDraft());
  };

  const beginWriting = () => {
    fireOnce('started', () =>
      trackTwentyAnswersEvent('twenty_answers_started', {
        courseId: draft.courseId,
        timeframeMonths: draft.timeframeMonths,
      })
    );
    update({ stage: 'write' });
    window.scrollTo({ top: 0 });
  };

  const confirmChoice = () => {
    if (draft.chosenIndex === null) return;
    trackTwentyAnswersEvent('twenty_answers_answer_chosen', {
      courseId: draft.courseId,
      chosenIndex: draft.chosenIndex,
    });
    update({ stage: 'results' });
    window.scrollTo({ top: 0 });
  };

  const exportPlan = () => {
    if (!course) return;
    const markdown = buildTwentyAnswersPlanMarkdown(draft, course);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'apex-20-answers-plan.md';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setExported(true);
    trackTwentyAnswersEvent('twenty_answers_plan_exported', {
      courseId: draft.courseId,
    });
  };

  const visiblePathways = useMemo(() => {
    if (initialTrack && PATHWAYS.includes(initialTrack as DisciplineTrack)) {
      const track = initialTrack as DisciplineTrack;
      return [track, ...PATHWAYS.filter((pathway) => pathway !== track)];
    }
    return PATHWAYS;
  }, [initialTrack]);

  const roleGroups = useMemo(() => {
    const q = roleQuery.trim().toLowerCase();
    return visiblePathways
      .map((pathway) => ({
        pathway,
        courses: COURSE_CATALOG.filter((c) => c.track === pathway).filter(
          (c) =>
            !q ||
            roleTitleForCourse(c).toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q) ||
            c.level.toLowerCase().includes(q) ||
            c.track.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.courses.length > 0);
  }, [visiblePathways, roleQuery]);
  const roleMatchCount = roleGroups.reduce(
    (sum, group) => sum + group.courses.length,
    0
  );

  if (!hydrated) {
    return (
      <p role="status" className="py-16 text-center text-sm text-[#475569]">
        Loading the exercise…
      </p>
    );
  }

  return (
    <div data-testid="twenty-answers-exercise">
      {draft.stage === 'setup' && (
        <section aria-labelledby="twenty-answers-setup-heading">
          <h2
            id="twenty-answers-setup-heading"
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]"
          >
            Not sure where to start? Write your way there.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#475569]">
            Answer one question 20 different ways. The first few will be
            obvious — the last few are usually the ones worth building a plan
            around. It takes about 15 minutes, there are no right answers,
            and nothing here is written for you.
          </p>
          <p className="mt-3 inline-flex items-start gap-2 text-sm text-[#475569]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
            <span>
              Your answers are private. They are saved only in this browser,
              never published, and never sent anywhere. (Like the rest of
              the site, this page visit itself is counted anonymously in
              our own database — your answers are not.) You can download
              your plan at the end — no sign-up needed.
            </span>
          </p>

          {resumed && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0056D2]/30 bg-[#0056D2]/5 px-4 py-3">
              <p className="text-sm font-semibold text-[#0F172A]">
                You have a saved draft in this browser ({filled}/
                {TWENTY_ANSWERS_TOTAL} answers).
              </p>
              <button
                type="button"
                onClick={startOver}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Start over
              </button>
            </div>
          )}

          <h2 className="mt-10 text-lg font-bold text-[#0F172A]">
            1. Which role are you aiming for?
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Pick the closest match from Apex Academy&apos;s three pathways
            (14 roles). This also decides which course we recommend at the
            end. <strong className="text-[#0F172A]">Beginner</strong> means{' '}
            {LEVEL_DESCRIPTIONS.Beginner.toLowerCase()}{' '}
            <strong className="text-[#0F172A]">Intermediate</strong> means{' '}
            {LEVEL_DESCRIPTIONS.Intermediate.toLowerCase()}
          </p>
          <div className="relative mt-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B82]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={roleQuery}
              onChange={(event) => setRoleQuery(event.target.value)}
              placeholder="Search roles, courses or levels — e.g. data, designer, beginner"
              aria-label="Search target roles"
              data-testid="twenty-answers-role-search"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-base text-[#0F172A] outline-none focus:border-[#0056D2] focus:ring-2 focus:ring-[#0056D2]/30"
            />
          </div>
          <p className="mt-2 text-xs text-[#475569]" aria-live="polite">
            {roleQuery.trim()
              ? `${roleMatchCount} of 14 roles match “${roleQuery.trim()}”.`
              : 'Showing all 14 roles, grouped by pathway.'}
            {course && roleQuery.trim() && !roleGroups.some((g) => g.courses.some((c) => c.id === course.id))
              ? ` Your selected role (${roleTitleForCourse(course)}) is hidden by this search but stays selected.`
              : ''}
          </p>
          {roleGroups.length === 0 && (
            <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-[#475569]">
              No roles match that search. Try a shorter word, or clear the
              search to see all 14 roles.
            </p>
          )}
          {roleGroups.map(({ pathway, courses }) => (
            <fieldset key={pathway} className="mt-6">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-[#0056D2]">
                {pathway} pathway · {courses.length}{' '}
                {courses.length === 1 ? 'role' : 'roles'}
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {courses.map((c) => {
                  const selected = draft.courseId === c.id;
                  return (
                    <label
                      key={c.id}
                      className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 transition-colors ${
                        selected
                          ? 'border-[#0056D2] ring-2 ring-[#0056D2]/30'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="twenty-answers-role"
                        value={c.id}
                        checked={selected}
                        onChange={() => update({ courseId: c.id })}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#0056D2]"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-[#0F172A]">
                          {roleTitleForCourse(c)}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#475569]">
                          {c.title} course · {c.level} —{' '}
                          {LEVEL_DESCRIPTIONS[c.level]}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <h2 className="mt-10 text-lg font-bold text-[#0F172A]">
            2. Over what timeframe?
          </h2>
          <div
            role="radiogroup"
            aria-label="Timeframe"
            className="mt-3 grid grid-cols-3 gap-3"
          >
            {TWENTY_ANSWERS_TIMEFRAMES.map((months) => {
              const selected = draft.timeframeMonths === months;
              return (
                <button
                  key={months}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update({ timeframeMonths: months })}
                  className={`min-h-[44px] rounded-2xl border px-3 py-3 text-sm font-bold transition-colors ${
                    selected
                      ? 'border-[#0056D2] bg-[#0056D2] text-white'
                      : 'border-slate-200 bg-white text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  {months} months
                </button>
              );
            })}
          </div>

          {course && draft.timeframeMonths && (
            <p className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-relaxed text-[#0F172A]">
              Your question will be:{' '}
              <strong>
                {twentyAnswersQuestion(course, draft.timeframeMonths)}
              </strong>
            </p>
          )}

          <button
            type="button"
            disabled={!course || !draft.timeframeMonths}
            onClick={beginWriting}
            data-testid="twenty-answers-begin"
            className="mt-8 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0056D2] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0041A3] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {filled > 0 ? 'Continue writing' : 'Start writing my 20 answers'}
            <ArrowRight className="h-4 w-4" />
          </button>
          {(!course || !draft.timeframeMonths) && (
            <p className="mt-3 text-xs text-[#475569]">
              Choose a target role and a timeframe to begin.
            </p>
          )}
        </section>
      )}

      {draft.stage === 'write' && course && draft.timeframeMonths && (
        <section aria-labelledby="twenty-answers-question">
          <div className="sticky top-16 md:top-[72px] z-20 -mx-5 border-b border-slate-200 bg-[#F8FAFC]/95 px-5 py-3 backdrop-blur sm:-mx-6 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <p
                className="text-sm font-extrabold text-[#0F172A]"
                data-testid="twenty-answers-progress"
                aria-live="polite"
              >
                {filled}/{TWENTY_ANSWERS_TOTAL} answers
              </p>
              <p className="text-xs font-semibold text-[#475569]">
                Saved in this browser as you type
              </p>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-valuenow={filled}
              aria-valuemin={0}
              aria-valuemax={TWENTY_ANSWERS_TOTAL}
              aria-label="Answers written"
            >
              <div
                className="h-full rounded-full bg-[#0056D2] transition-all"
                style={{ width: `${(filled / TWENTY_ANSWERS_TOTAL) * 100}%` }}
              />
            </div>
          </div>

          <h2
            id="twenty-answers-question"
            className="mt-6 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]"
          >
            {twentyAnswersQuestion(course, draft.timeframeMonths)}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]" aria-live="polite">
            {encouragementForCount(filled)}
          </p>
          <button
            type="button"
            onClick={() => update({ stage: 'setup' })}
            className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:text-[#0041A3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Change role or timeframe
            (answers are kept)
          </button>

          <div className="mt-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Lightbulb className="h-3.5 w-3.5 text-[#F2A900]" />
              Stuck? Try a category
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TWENTY_ANSWERS_HINTS.map(({ label }) => (
                <button
                  key={label}
                  type="button"
                  aria-expanded={openHint === label}
                  onClick={() =>
                    setOpenHint(openHint === label ? null : label)
                  }
                  className={`min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                    openHint === label
                      ? 'border-[#0056D2] bg-[#0056D2]/10 text-[#0056D2]'
                      : 'border-slate-300 bg-white text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {openHint && (
              <p className="mt-2 text-sm text-[#475569]" aria-live="polite">
                {TWENTY_ANSWERS_HINTS.find((h) => h.label === openHint)?.hint}{' '}
                <span className="text-xs">
                  (Hints are categories only — the answer itself is yours to
                  write.)
                </span>
              </p>
            )}
          </div>

          <ol className="mt-6 space-y-3">
            {draft.answers.map((answer, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-3"
              >
                <span
                  aria-hidden="true"
                  className={`mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    answer.trim()
                      ? 'bg-[#0056D2] text-white'
                      : 'bg-slate-100 text-[#475569]'
                  }`}
                >
                  {index + 1}
                </span>
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Answer {index + 1} of 20</span>
                  <textarea
                    value={answer}
                    onChange={(event) => setAnswer(index, event.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder={
                      index === 0
                        ? 'Your first, most obvious answer…'
                        : index === TWENTY_ANSWERS_TOTAL - 1
                          ? 'The last one. Make it count…'
                          : 'Another way to answer…'
                    }
                    data-testid={`twenty-answers-answer-${index + 1}`}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-base leading-relaxed text-[#0F172A] outline-none focus:border-[#0056D2] focus:ring-2 focus:ring-[#0056D2]/30"
                  />
                </label>
                {answer.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAnswer(index, '')}
                    aria-label={`Delete answer ${index + 1}`}
                    className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              disabled={!complete}
              onClick={() => {
                update({ stage: 'choose' });
                window.scrollTo({ top: 0 });
              }}
              data-testid="twenty-answers-to-choose"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0056D2] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0041A3] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Choose my strongest answer
              <ArrowRight className="h-4 w-4" />
            </button>
            {!complete && (
              <p className="text-xs text-[#475569]">
                {TWENTY_ANSWERS_TOTAL - filled} more to go — all 20 are
                needed before you choose. You can edit any answer above at
                any time.
              </p>
            )}
          </div>
        </section>
      )}

      {draft.stage === 'choose' && course && draft.timeframeMonths && (
        <section aria-labelledby="twenty-answers-choose-heading">
          <h2
            id="twenty-answers-choose-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]"
          >
            Which one is strongest?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Read your 20 answers to &ldquo;
            {twentyAnswersQuestion(course, draft.timeframeMonths)}&rdquo; and
            pick the single one you would actually start with. Not the most
            impressive-sounding — the one with real pull.
          </p>
          <div className="mt-6 space-y-3" role="radiogroup" aria-label="Your 20 answers">
            {draft.answers.map((answer, index) => {
              const selected = draft.chosenIndex === index;
              return (
                <label
                  key={index}
                  className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 transition-colors ${
                    selected
                      ? 'border-[#0056D2] ring-2 ring-[#0056D2]/30'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="twenty-answers-chosen"
                    checked={selected}
                    onChange={() => update({ chosenIndex: index })}
                    data-testid={`twenty-answers-choose-${index + 1}`}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#0056D2]"
                  />
                  <span className="min-w-0 text-sm leading-relaxed text-[#0F172A]">
                    <span className="mr-2 font-extrabold text-[#0056D2]">
                      {index + 1}.
                    </span>
                    {answer.trim()}
                  </span>
                </label>
              );
            })}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              disabled={draft.chosenIndex === null}
              onClick={confirmChoice}
              data-testid="twenty-answers-confirm-choice"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0056D2] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0041A3] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Build my plan around this answer
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => update({ stage: 'write' })}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" /> Edit my answers
            </button>
          </div>
        </section>
      )}

      {draft.stage === 'results' &&
        course &&
        draft.timeframeMonths &&
        draft.chosenIndex !== null && (
          <section aria-labelledby="twenty-answers-results-heading">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0056D2]">
              <CheckCircle2 className="h-4 w-4" /> Your plan
            </p>
            <h2
              id="twenty-answers-results-heading"
              className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]"
            >
              Start with this one
            </h2>
            <blockquote className="mt-4 rounded-2xl border-l-4 border-[#F2A900] bg-white px-5 py-4 text-lg font-semibold leading-relaxed text-[#0F172A]">
              {draft.answers[draft.chosenIndex].trim()}
            </blockquote>
            <p className="mt-3 text-sm text-[#475569]">
              Chosen from your 20 answers for becoming a{' '}
              {roleTitleForCourse(course)} over the next{' '}
              {draft.timeframeMonths} months. The other 19 are in your
              downloadable plan below.
            </p>

            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0056D2]">
                Recommended course · {course.track} pathway
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                {course.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                <InlineMarkdown text={course.subtitle} />
              </p>
              <p className="mt-2 text-sm text-[#334155]">
                <strong className="text-[#0F172A]">{course.level}</strong> ·{' '}
                {course.moduleCount} lessons ·{' '}
                <strong className="text-[#0F172A]">
                  {formatPlanPrice(PRICING_PLANS.single_course, 'AED')} (
                  {formatPlanPrice(PRICING_PLANS.single_course, 'USD')})
                </strong>{' '}
                one payment for life, or Apex Plus{' '}
                {formatPlanPrice(PRICING_PLANS.pro_monthly, 'AED')} (
                {formatPlanPrice(PRICING_PLANS.pro_monthly, 'USD')}) for 31 days for
                all 14 courses. Start with a 7-day free trial (free account, no card
                upfront); it expires with no charge and paid access does not auto-renew.
              </p>
              <div className="mt-5 rounded-2xl bg-[#F8FAFC] px-4 py-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                  What you finish by Lesson 12
                </p>
                <p className="mt-1.5 text-base font-bold text-[#0F172A]">
                  <InlineMarkdown text={course.capstoneTitle} />
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                  <InlineMarkdown text={course.capstoneSummary} />
                </p>
                <ul className="mt-3 space-y-1.5">
                  {course.capstoneDeliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-[#0F172A]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
                      <span><InlineMarkdown text={item} /></span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/courses/${course.slug}/lesson/1`}
                  onClick={() =>
                    trackTwentyAnswersEvent('twenty_answers_lesson1_started', {
                      courseId: course.id,
                    })
                  }
                  data-testid="twenty-answers-lesson1-cta"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#0056D2] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0041A3]"
                >
                  <Play className="h-4 w-4 fill-[#F2A900] text-[#F2A900]" />
                  Start {course.title} Lesson 1 free — no sign-up
                </Link>
                <Link
                  href={`/courses/${course.slug}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0F172A]"
                >
                  See the full course
                </Link>
              </div>
              <p className="mt-3 text-xs text-[#475569]">{FREE_TIER_SUMMARY}</p>
            </div>

            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="text-base font-extrabold text-[#0F172A]">
                Keep your plan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Download all 20 answers, your chosen answer, and the course
                recommendation as a Markdown file — no sign-up, no email
                address. Your answers also stay saved in this browser, so
                you can come back to this page and pick up where you left
                off. They are not saved to an Apex Academy account and we
                cannot email them to you, so the download is your permanent
                copy.
              </p>
              <button
                type="button"
                onClick={exportPlan}
                data-testid="twenty-answers-export"
                className="mt-4 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#0056D2] bg-white px-6 py-3 text-sm font-bold text-[#0056D2] transition-colors hover:bg-[#0056D2]/5"
              >
                <Download className="h-4 w-4" />
                Download my plan (.md)
              </button>
              {exported && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]" aria-live="polite">
                  <CheckCircle2 className="h-4 w-4 text-[#0056D2]" />
                  Downloaded — check your downloads folder.
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => update({ stage: 'choose' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0F172A]"
              >
                <ArrowLeft className="h-4 w-4" /> Choose a different answer
              </button>
              <button
                type="button"
                onClick={() => update({ stage: 'write' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0F172A]"
              >
                Edit my 20 answers
              </button>
              <button
                type="button"
                onClick={startOver}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-4 py-3 text-sm font-bold text-[#475569] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" /> Delete and start over
              </button>
            </div>
          </section>
        )}
    </div>
  );
}
