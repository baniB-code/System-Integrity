'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

export function NotificationsBell({
  unreadCount,
  role,
}: {
  unreadCount: number;
  role: string;
}) {
  const dashHref =
    role === 'employer'
      ? '/dashboard/employer/notifications'
      : role === 'admin'
        ? '/dashboard/admin'
        : '/dashboard/seeker/notifications';

  return (
    <Link
      href={dashHref}
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#F3F4F6] transition-colors"
      aria-label={`Notifications (${unreadCount} unread)`}
    >
      <Bell className="w-5 h-5 text-[#0B1B2B]" />
      {unreadCount > 0 && (
        <span
          className={cn(
            'absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-semibold inline-flex items-center justify-center',
          )}
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
