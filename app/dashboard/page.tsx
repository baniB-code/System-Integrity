import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * Bare /dashboard — routes to the role-specific dashboard.
 * Middleware already ensures the user is authenticated and verified.
 */
export const dynamic = 'force-dynamic';

export default async function DashboardRedirect() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle<{ role: 'seeker' | 'employer' | 'admin' }>();

  if (profile?.role === 'admin') redirect('/dashboard/admin');
  if (profile?.role === 'employer') redirect('/dashboard/employer');
  redirect('/dashboard/seeker');
}
