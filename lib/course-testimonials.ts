export interface CourseTestimonial {
  id: string;
  learnerName: string;
  currentRole: string;
  priorBackground: string;
  outcomeHighlight: string;
  rubricScore: number;
  verificationCode: string;
  quote: string;
}

export const COURSE_TESTIMONIALS_BY_ID: Record<string, CourseTestimonial[]> = {};

export function getCourseTestimonials(courseId: string): CourseTestimonial[] {
  return COURSE_TESTIMONIALS_BY_ID[courseId] ?? [];
}
