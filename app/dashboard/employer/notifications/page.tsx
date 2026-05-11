import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { timeAgo } from '@/lib/utils';
import { markAllRead } from '@/app/dashboard/seeker/notifications/actions';

export const metadata: Metadata = { title: 'Inbox' };
export const dynamic = 'force-dynamic';

export default async function EmployerInboxPage() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();

  const { data: notifs } = await supabase
    .from('notifications')
    .select('id, title, body, link, is_read, channels, created_at, type')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(100);

  const unread = (notifs ?? []).filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
            Inbox
          </h1>
          <p className="text-sm text-[#6B7280]">
            {unread > 0 ? `${unread} unread notifications` : "You're all caught up."}
          </p>
        </div>
        {unread > 0 && (
          <form action={markAllRead}>
            <Button type="submit" variant="outline" size="sm">
              Mark all as read
            </Button>
          </form>
        )}
      </div>

      {(notifs ?? []).length === 0 ? (
        <Card className="p-12 text-center text-sm text-[#6B7280]">
          No notifications yet.
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-[rgba(11,27,43,0.06)]">
            {(notifs ?? []).map((n) => (
              <li key={n.id}>
                <Link
                  href={n.link ?? '#'}
                  className={`flex gap-3 px-5 py-4 hover:bg-[#F3F4F6]/50 transition-colors ${
                    n.is_read ? 'opacity-80' : 'bg-[#F97316]/5'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-[#0B1B2B] truncate">
                        {n.title}
                      </p>
                      {!n.is_read && (
                        <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                      )}
                    </div>
                    {n.body && (
                      <p className="text-sm text-[#6B7280] line-clamp-2">{n.body}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#6B7280] uppercase tracking-wider">
                      <span>{timeAgo(n.created_at)}</span>
                      {n.channels.includes('email') && <span>· Email</span>}
                      {n.channels.includes('sms') && <span>· SMS</span>}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
