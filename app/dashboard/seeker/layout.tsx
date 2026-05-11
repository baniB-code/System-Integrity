import { redirect } from 'next/navigation';
import { DashboardShell, type NavItem } from '@/components/layout/dashboard-shell';
import { requireProfile, getUnreadNotificationCount } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

const NAV: NavItem[] = [
  { href: '/dashboard/seeker', label: 'Home', icon: 'home' },
  { href: '/dashboard/seeker/jobs', label: 'Browse', icon: 'search', matchPrefix: true },
  {
    href: '/dashboard/seeker/applications',
    label: 'Applications',
    icon: 'briefcase',
    matchPrefix: true,
  },
  { href: '/dashboard/seeker/notifications', label: 'Inbox', icon: 'bell' },
  { href: '/dashboard/seeker/profile', label: 'Profile', icon: 'user' },
  { href: '/dashboard/seeker/settings', label: 'Settings', icon: 'settings' },
];

export default async function SeekerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireProfile(['seeker']);

  // If not onboarded, force the wizard.
  const supabase = createClient();
  const { data: sp } = await supabase
    .from('seeker_profiles')
    .select('onboarded')
    .eq('id', profile.id)
    .maybeSingle();
  if (!sp?.onboarded) redirect('/onboarding/seeker');

  const unread = await getUnreadNotificationCount(profile.id);

  return (
    <DashboardShell
      user={{
        displayName: profile.full_name,
        email: profile.email,
        role: profile.role,
      }}
      nav={NAV}
      unreadCount={unread}
    >
      {children}
    </DashboardShell>
  );
}
