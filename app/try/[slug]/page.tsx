import { redirect } from 'next/navigation';
import { getCourseSummaryById, getCourseSummaryBySlug } from '@/lib/catalog-index';
import { lessonOnePath } from '@/lib/routes';

/** Short alias for the free Lesson 1 route: /try/[course-slug-or-id]. */
export default async function TryCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourseSummaryBySlug(slug) ?? getCourseSummaryById(slug);
  redirect(course ? lessonOnePath(course.slug) : '/courses');
}
