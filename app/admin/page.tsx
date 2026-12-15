import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { verifySignedAdminToken } from '@/lib/admin-auth';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Console — Apex Academy',
  description: 'Protected curriculum management and credential verification console for Apex Academy.',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const adminCookie = cookieStore.get('apex_admin_session')?.value;
  const cookieValid = adminCookie ? verifySignedAdminToken(adminCookie).valid : false;

  let hasSupabaseUser = false;
  if (!cookieValid) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        hasSupabaseUser = Boolean(data?.user);
      }
    } catch {
      hasSupabaseUser = false;
    }
  }

  if (!cookieValid && !hasSupabaseUser) {
    redirect('/signin?next=/admin');
  }

  return <AdminDashboard />;
}
