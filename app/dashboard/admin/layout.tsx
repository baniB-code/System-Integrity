import { DashboardShell, type NavItem } from '@/components/layout/dashboard-shell';
import { requireProfile, getUnreadNotificationCount } from '@/lib/auth';

const NAV: NavItem[] = [
  { href: '/dashboard/admin', label: 'Home', icon: 'dashboard' },
  { href: '/dashboard/admin/users', label: 'Users', icon: 'users', matchPrefix: true },
  { href: '/dashboard/admin/jobs', label: 'Jobs', icon: 'briefcase', matchPrefix: true },
  { href: '/dashboard/admin/reports', label: 'Reports', icon: 'flag', matchPrefix: true },
  { href: '/dashboard/admin/settings', label: 'Settings', icon: 'settings' },
];

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireProfile(['admin']);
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
