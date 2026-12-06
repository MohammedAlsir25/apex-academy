import React from 'react';
import { CheckCircle2, ShieldCheck, Star } from 'lucide-react';
import type { CourseTestimonial } from '@/lib/course-testimonials';
import { ScrollReveal } from './FluidPrimitives';

interface CourseTestimonialsSectionProps {
  courseTitle: string;
  courseRating: number;
  reviewCount: number;
  testimonials: CourseTestimonial[];
}

export function CourseTestimonialsSection({
  courseTitle,
  courseRating,
  reviewCount,
  testimonials,
}: CourseTestimonialsSectionProps) {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="course-testimonials-heading"
      data-testid="course-testimonials-section"
      className="py-16 bg-[#F8FAFC] border-b border-slate-200"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0056D2]">
                Testimonials
              </p>
              <h2
                id="course-testimonials-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] leading-[1.15] text-[#0F172A] text-balance"
              >
                What graduates built in {courseTitle}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#475569] leading-relaxed">
                Verified capstone scores, career transitions, and production outcomes reported by past learners.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#475569] tabular-nums shrink-0">
              <Star className="w-4 h-4 fill-[#F2A900] text-[#F2A900] shrink-0" />
              <span className="font-bold text-[#0F172A]">{courseRating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>{reviewCount.toLocaleString('en-US')} graduate reviews</span>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((item, idx) => (
            <ScrollReveal key={item.id} delay={idx * 0.08} yOffset={16}>
              <article
                data-testid="course-testimonial-card"
                className="h-full rounded-2xl bg-white border border-slate-200 shadow-sm p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0056D2]">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <ShieldCheck className="w-4 h-4 text-[#F2A900] shrink-0" />
                      <span>Rubric {item.rubricScore}/100</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      {item.verificationCode}
                    </span>
                  </div>

                  <blockquote className="mt-4 text-[15px] text-[#334155] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <div>
                    <p className="text-sm font-extrabold text-[#0F172A]">{item.learnerName}</p>
                    <p className="text-xs font-semibold text-[#0056D2] mt-0.5">
                      {item.currentRole}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">{item.priorBackground}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-start gap-2 text-xs text-[#334155] font-medium leading-snug">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2] mt-0.5 shrink-0" />
                    <span>{item.outcomeHighlight}</span>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
