import { type NextRequest } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { COURSES } from '@/lib/curriculum';
import { courseDurationMinutes, formatDuration } from '@/lib/course-metrics';
import { isServerSupabaseConfigured } from '@/lib/supabase/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';

export async function GET(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return jsonWithCors(request, { error: 'Admin authentication required.' }, { status: 401 });
  }

  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'admin_overview',
    limit: 60,
    windowMs: 60_000,
    userId: auth.email,
  });
  if (blockedResponse) return blockedResponse;

  const totalLessons = COURSES.reduce((sum, c) => sum + c.modules.length, 0);
  const tracks = Array.from(new Set(COURSES.map((c) => c.track)));

  return jsonWithCors(request, {
    adminEmail: auth.email,
    authMethod: auth.method,
    supabaseConfigured: isServerSupabaseConfigured,
    catalogSummary: {
      totalCourses: COURSES.length,
      totalLessons,
      totalTracks: tracks.length,
      courses: COURSES.map((course) => ({
        id: course.id,
        title: course.title,
        track: course.track,
        level: course.level,
        lessons: course.modules.length,
        duration: formatDuration(courseDurationMinutes(course)),
        capstoneTitle: course.capstoneTitle,
        instructor: 'Apex Academy',
      })),
    },
  });
}
