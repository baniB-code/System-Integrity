import type { Metadata } from 'next';
import { Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { initials, timeAgo } from '@/lib/utils';

export const metadata: Metadata = { title: 'Reviews' };
export const dynamic = 'force-dynamic';

export default async function EmployerReviewsPage() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();

  const { data: reviews } = await supabase
    .from('reviews')
    .select(
      `id, rating, comment, created_at,
       reviewer:profiles!reviews_reviewer_id_fkey(id, full_name, avatar_url),
       job:jobs!reviews_job_id_fkey(id, title)`,
    )
    .eq('reviewee_id', profile.id)
    .order('created_at', { ascending: false });

  type Row = {
    id: string;
    rating: number;
    comment: string | null;
    created_at: string;
    reviewer: { id: string; full_name: string; avatar_url: string | null } | null;
    job: { id: string; title: string } | null;
  };

  const list: Row[] = ((reviews ?? []) as unknown as Row[]).map((r) => ({
    ...r,
    reviewer: Array.isArray(r.reviewer) ? r.reviewer[0] : r.reviewer,
    job: Array.isArray(r.job) ? r.job[0] : r.job,
  }));

  const avg =
    list.length > 0 ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Reviews
        </h1>
        <p className="text-sm text-[#6B7280]">
          Honest feedback from seekers who&rsquo;ve worked with you. Build trust →
          attract better applicants.
        </p>
      </div>

      <Card className="p-6 flex items-center gap-6">
        <div className="text-center">
          <p className="font-display text-4xl font-bold text-[#0B1B2B]">
            {avg.toFixed(1)}
          </p>
          <div className="flex items-center justify-center gap-0.5 mt-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  n <= Math.round(avg)
                    ? 'fill-[#F5C26B] text-[#F5C26B]'
                    : 'text-[#E5E7EB]'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-[#6B7280] mt-1">
            {list.length} review{list.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex-1 space-y-1.5">
          {[5, 4, 3, 2, 1].map((n) => {
            const count = list.filter((r) => r.rating === n).length;
            const pct = list.length ? (count / list.length) * 100 : 0;
            return (
              <div key={n} className="flex items-center gap-2 text-xs">
                <span className="w-3 text-[#6B7280]">{n}</span>
                <Star className="w-3 h-3 text-[#F5C26B] fill-[#F5C26B]" />
                <div className="flex-1 h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden">
                  <div className="h-full bg-[#F5C26B]" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-6 text-right text-[#6B7280]">{count}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {list.length === 0 ? (
        <Card className="p-12 text-center text-sm text-[#6B7280]">
          <Star className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
          No reviews yet. Confirm hires and seekers will be prompted to rate you.
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-start gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{initials(r.reviewer?.full_name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-[#0B1B2B]">
                      {r.reviewer?.full_name ?? 'Anonymous'}
                    </p>
                    <span className="text-xs text-[#6B7280]">
                      · {timeAgo(r.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= r.rating
                            ? 'fill-[#F5C26B] text-[#F5C26B]'
                            : 'text-[#E5E7EB]'
                        }`}
                      />
                    ))}
                  </div>
                  {r.job?.title && (
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      For: {r.job.title}
                    </p>
                  )}
                  {r.comment && (
                    <p className="text-sm text-[#0B1B2B] mt-2 whitespace-pre-wrap">
                      {r.comment}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
