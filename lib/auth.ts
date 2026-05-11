import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile, UserRole } from '@/types/database';

/**
 * Loads the current user + profile or redirects appropriately.
 * Use at the top of any protected server component / route handler.
 */
export async function requireProfile(allowedRoles?: UserRole[]): Promise<{
  user: { id: string; email: string; email_confirmed_at: string | null };
  profile: Profile;
}> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  if (!user.email_confirmed_at) redirect('/verify-email');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    // Should be impossible (DB trigger creates it), but handle the race.
    redirect('/login?error=Profile%20not%20found.');
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    // Wrong role — bounce to their dashboard
    if (profile.role === 'admin') redirect('/dashboard/admin');
    if (profile.role === 'employer') redirect('/dashboard/employer');
    redirect('/dashboard/seeker');
  }

  return {
    user: {
      id: user.id,
      email: user.email ?? '',
      email_confirmed_at: user.email_confirmed_at ?? null,
    },
    profile,
  };
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const supabase = createClient();
  const { count } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  return count ?? 0;
}
