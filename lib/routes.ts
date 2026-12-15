/** Canonical shareable routes (Section 3: UX/navigation). */
export function lessonOnePath(slug: string): string {
  return `/courses/${slug}/lesson/1`;
}

export function coursePath(slug: string): string {
  return `/courses/${slug}`;
}

export function verifyPath(code?: string | null): string {
  return code ? `/verify?code=${encodeURIComponent(code)}` : '/verify';
}
