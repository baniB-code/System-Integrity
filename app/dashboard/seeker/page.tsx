import Link from 'next/link';
import type { Metadata } from 'next';
import { Briefcase, Eye, Sparkles, TrendingUp, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { JobCard, type JobCardJob } from '@/components/jobs/job-card';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { APPLICATION_STATUSES } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import type { JobCategory } from '@/types/database';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

export default async function SeekerHome() {
  const { profile } = await requireProfile(['seeker']);
  const supabase = createClient();

  const [{ data: seekerProfile }, { data: applications }, { data: recentNotifs }] =
    await Promise.all([
      supabase
        .from('seeker_profiles')
        .select('headline, skills, resume_url, preferred_categories')
        .eq('id', profile.id)
        .maybeSingle(),
      supabase
        .from('applications')
        .select('id, status, applied_at, jobs!inner(title, category)')
        .eq('seeker_id', profile.id)
        .order('applied_at', { ascending: false })
        .limit(5),
      supabase
        .from('notifications')
        .select('id, title, body, link, created_at, is_read')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(4),
    ]);

  // Profile strength heuristic
  const filled = [
    Boolean(seekerProfile?.headline),
    (seekerProfile?.skills?.length ?? 0) > 0,
    Boolean(seekerProfile?.resume_url),
    (seekerProfile?.preferred_categories?.length ?? 0) > 0,
    Boolean(profile.avatar_url),
    Boolean(profile.bio),
  ];
  const strength = Math.round((filled.filter(Boolean).length / filled.length) * 100);

  const appsByStatus = (applications ?? []).reduce(
    (acc, a) => {
      acc[a.status] = (acc[a.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Recommended jobs based on preferred categories
  const preferred = (seekerProfile?.preferred_categories ?? []) as JobCategory[];
  let recommendedQuery = supabase
    .from('jobs')
    .select(
      `id, title, category, job_type, barangay, location, is_remote,
       salary_min, salary_max, salary_period, is_featured, is_urgent, created_at,
       employer:employer_profiles!inner(company_name, company_logo_url),
       employer_profile:profiles!jobs_employer_id_fkey(is_verified)`,
    )
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(6);
  if (preferred.length > 0) recommendedQuery = recommendedQuery.in('category', preferred);
  const { data: rawRec } = await recommendedQuery.returns<
    (JobCardJob & { employer_profile?: { is_verified: boolean | null } | null })[]
  >();
  const recommended: JobCardJob[] = (rawRec ?? []).map((j) => ({
    ...j,
    employer: { ...(j.employer ?? {}), is_verified: j.employer_profile?.is_verified ?? null },
  }));

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Maayong adlaw, {profile.full_name.split(' ')[0]}!
        </h1>
        <p className="text-sm text-[#6B7280]">
          Here&rsquo;s a snapshot of your job search today.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat
          icon={<Briefcase className="w-5 h-5" />}
          label="Active applications"
          value={(applications ?? []).filter((a) =>
            ['pending', 'reviewed', 'shortlisted'].includes(a.status),
          ).length}
        />
        <Stat
          icon={<Sparkles className="w-5 h-5" />}
          label="Shortlisted"
          value={appsByStatus.shortlisted ?? 0}
          accent="bg-[#F5C26B]/15 text-[#F5C26B]"
        />
        <Stat
          icon={<TrendingUp className="w-5 h-5" />}
          label="Hires"
          value={appsByStatus.hired ?? 0}
          accent="bg-[#16A34A]/10 text-[#16A34A]"
        />
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-[#6B7280]">
              Profile strength
            </span>
            <span className="text-sm font-semibold text-[#0F766E]">{strength}%</span>
          </div>
          <Progress value={strength} />
          <Link
            href="/dashboard/seeker/profile"
            className="text-xs text-[#0F766E] hover:underline mt-3 inline-block"
          >
            Improve your profile →
          </Link>
        </Card>
      </div>

      {/* Recommended */}
      {recommended.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0B1B2B]">
                Recommended for you
              </h2>
              <p className="text-sm text-[#6B7280]">
                Based on your preferred categories
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/seeker/jobs">
                Browse all <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommended.slice(0, 3).map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
        </section>
      )}

      {/* Recent applications */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1B2B]">
              Recent applications
            </h2>
            <Link
              href="/dashboard/seeker/applications"
              className="text-sm text-[#0F766E] hover:underline"
            >
              View all →
            </Link>
          </div>
          {(applications ?? []).length === 0 ? (
            <p className="text-sm text-[#6B7280] py-6 text-center">
              You haven&rsquo;t applied to any jobs yet.{' '}
              <Link href="/jobs" className="text-[#0F766E] hover:underline">
                Browse jobs
              </Link>
            </p>
          ) : (
            <ul className="divide-y divide-[rgba(11,27,43,0.06)]">
              {(applications ?? []).map((a) => {
                const statusMeta = APPLICATION_STATUSES.find((s) => s.value === a.status);
                const job = Array.isArray(a.jobs) ? a.jobs[0] : a.jobs;
                return (
                  <li key={a.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/dashboard/seeker/applications/${a.id}`}
                      className="flex items-center justify-between gap-3 hover:bg-[#F3F4F6]/50 rounded-xl px-3 py-2 -mx-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#0B1B2B] truncate">
                          {job?.title ?? 'Untitled job'}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          Applied {timeAgo(a.applied_at)}
                        </p>
                      </div>
                      <Badge className={statusMeta?.color}>{statusMeta?.label ?? a.status}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1B2B]">Inbox</h2>
            <Link
              href="/dashboard/seeker/notifications"
              className="text-sm text-[#0F766E] hover:underline"
            >
              All
            </Link>
          </div>
          {(recentNotifs ?? []).length === 0 ? (
            <p className="text-sm text-[#6B7280] py-6 text-center">
              No notifications yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {(recentNotifs ?? []).map((n) => (
                <li key={n.id}>
                  <Link
                    href={n.link ?? '/dashboard/seeker/notifications'}
                    className="block rounded-xl px-3 py-2 hover:bg-[#F3F4F6]/60 -mx-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[#0B1B2B] line-clamp-1">
                        {n.title}
                      </p>
                      {!n.is_read && (
                        <span className="w-2 h-2 mt-1 rounded-full bg-[#F97316] flex-shrink-0" />
                      )}
                    </div>
                    {n.body && (
                      <p className="text-xs text-[#6B7280] line-clamp-2 mt-0.5">{n.body}</p>
                    )}
                    <p className="text-[10px] text-[#6B7280] mt-1">{timeAgo(n.created_at)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  accent = 'bg-[#0F766E]/10 text-[#0F766E]',
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <Card className="p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accent}`}>
        {icon}
      </div>
      <p className="text-xs uppercase tracking-wider text-[#6B7280]">{label}</p>
      <p className="text-2xl font-bold text-[#0B1B2B] font-display">{value}</p>
    </Card>
  );
}
