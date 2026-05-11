'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Briefcase,
  Flag,
  Home,
  LayoutDashboard,
  Search,
  Settings,
  Star,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import { UserMenu } from './user-menu';
import { NotificationsBell } from './notifications-bell';

/**
 * Icon registry. Server components can only pass serializable props to client
 * components (no function references), so we pass string keys here and resolve
 * to the actual Lucide component on the client.
 */
const ICONS = {
  home: Home,
  search: Search,
  briefcase: Briefcase,
  bell: Bell,
  user: UserRound,
  settings: Settings,
  dashboard: LayoutDashboard,
  users: Users,
  star: Star,
  flag: Flag,
} as const satisfies Record<string, LucideIcon>;

export type NavIconKey = keyof typeof ICONS;

export type NavItem = {
  href: string;
  label: string;
  icon: NavIconKey;
  matchPrefix?: boolean;
};

export function DashboardShell({
  user,
  nav,
  unreadCount,
  children,
}: {
  user: { displayName: string; email: string; role: string };
  nav: NavItem[];
  unreadCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const accent = roleAccent(user.role);

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-[rgba(11,27,43,0.05)] flex-col">
        <div className="px-6 py-5 border-b border-[rgba(11,27,43,0.05)]">
          <Logo size="sm" />
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => {
            const active = item.matchPrefix
              ? pathname.startsWith(item.href)
              : pathname === item.href;
            const Icon = ICONS[item.icon];
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors',
                  active
                    ? 'bg-[#0F766E]/10 text-[#0F766E] font-medium'
                    : 'text-[#0B1B2B] hover:bg-[#F3F4F6]',
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-[rgba(11,27,43,0.05)]">
          <div className="px-3 py-2 text-xs text-[#6B7280]">
            <div className="inline-flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
              <span>{accent.label}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-[rgba(11,27,43,0.05)] sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div className="lg:hidden">
              <Logo size="sm" />
            </div>
            <div className="hidden lg:block flex-1" />
            <div className="flex items-center gap-2">
              <NotificationsBell unreadCount={unreadCount} role={user.role} />
              <UserMenu
                displayName={user.displayName}
                email={user.email}
                role={user.role}
              />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-6">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[rgba(11,27,43,0.05)] z-40">
          <div className="grid grid-cols-5 gap-1 px-2 py-1.5">
            {nav.slice(0, 5).map((item) => {
              const active = item.matchPrefix
                ? pathname.startsWith(item.href)
                : pathname === item.href;
              const Icon = ICONS[item.icon];
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl text-[10px]',
                    active ? 'text-[#0F766E]' : 'text-[#6B7280]',
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="truncate max-w-full">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

function roleAccent(role: string) {
  switch (role) {
    case 'employer':
      return { label: 'Employer account', dot: 'bg-[#F97316]' };
    case 'admin':
      return { label: 'Admin account', dot: 'bg-[#DC2626]' };
    default:
      return { label: 'Job seeker account', dot: 'bg-[#0F766E]' };
  }
}
