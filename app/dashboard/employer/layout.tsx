import { redirect } from 'next/navigation';
import { DashboardShell, type NavItem } from '@/components/layout/dashboard-shell';
import { requireProfile, getUnreadNotificationCount } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

const NAV: NavItem[] = [
  { href: '/dashboard/employer', label: 'Home', icon: 'dashboard' },
  {
    href: '/dashboard/employer/jobs',
    label: 'Jobs',
    icon: 'briefcase',
    matchPrefix: true,
  },
  {
    href: '/dashboard/employer/applicants',
    label: 'Applicants',
    icon: 'users',
    matchPrefix: true,
  },
  {
    href: '/dashboard/employer/reviews',
    label: 'Reviews',
    icon: 'star',
  },
  { href: '/dashboard/employer/notifications', label: 'Inbox', icon: 'bell' },
  { href: '/dashboard/employer/profile', label: 'Settings', icon: 'settings', matchPrefix: true },
];

export default async function EmployerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();
  const { data: ep } = await supabase
    .from('employer_profiles')
    .select('onboarded')
    .eq('id', profile.id)
    .maybeSingle();
  if (!ep?.onboarded) redirect('/onboarding/employer');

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
