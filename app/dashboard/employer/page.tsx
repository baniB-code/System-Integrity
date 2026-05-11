import Link from 'next/link';
import type { Metadata } from 'next';
import { Briefcase, Users, CheckCircle2, Plus, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { APPLICATION_STATUSES } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';

export const metadata: Metadata = { title: 'Employer dashboard' };
export const dynamic = 'force-dynamic';

export default async function EmployerHome() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();

  const [
    { count: openJobs },
    { count: newApplicantsToday },
    { count: hiresThisMonth },
    { data: recentJobs },
    { data: recentApps },
  ] = await Promise.all([
    supabase
      .from('jobs')
      .select('id', { count: 'exact', head: true })
      .eq('employer_id', profile.id)
      .eq('status', 'open'),
    supabase
      .from('applications')
      .select('id', { count: 'exact', head: true })
      .eq('employer_id', profile.id)
      .gte(
        'applied_at',
        new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
      ),
    supabase
      .from('applications')
      .select('id', { count: 'exact', head: true })
      .eq('employer_id', profile.id)
      .eq('status', 'hired')
      .gte(
        'updated_at',
        new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
      ),
    supabase
      .from('jobs')
      .select('id, title, status, views, created_at')
      .eq('employer_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('applications')
      .select(
        `id, status, applied_at,
         seeker:profiles!applications_seeker_id_fkey(full_name, barangay),
         jobs!inner(id, title)`,
      )
      .eq('employer_id', profile.id)
      .order('applied_at', { ascending: false })
      .limit(5),
  ]);

  return (
    <div className="space-y-8 max-w-7xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
            Welcome back, {profile.full_name.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#6B7280]">
            Track your hiring pipeline at a glance.
          </p>
        </div>
        <Button asChild variant="accent">
          <Link href="/dashboard/employer/jobs/new">
            <Plus className="w-4 h-4" /> Post a job
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat
          icon={<Briefcase className="w-5 h-5" />}
          label="Open jobs"
          value={openJobs ?? 0}
        />
        <Stat
          icon={<Users className="w-5 h-5" />}
          label="New applicants today"
          value={newApplicantsToday ?? 0}
          accent="bg-[#F97316]/10 text-[#F97316]"
        />
        <Stat
          icon={<CheckCircle2 className="w-5 h-5" />}
          label="Hires this month"
          value={hiresThisMonth ?? 0}
          accent="bg-[#16A34A]/10 text-[#16A34A]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1B2B]">
              Your job listings
            </h2>
            <Link
              href="/dashboard/employer/jobs"
              className="text-sm text-[#0F766E] hover:underline"
            >
              Manage all →
            </Link>
          </div>
          {(recentJobs ?? []).length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-[#6B7280] mb-3">
                You haven&rsquo;t posted any jobs yet.
              </p>
              <Button asChild variant="accent">
                <Link href="/dashboard/employer/jobs/new">Post your first job</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-[rgba(11,27,43,0.06)]">
              {(recentJobs ?? []).map((j) => (
                <li key={j.id} className="py-3">
                  <Link
                    href={`/dashboard/employer/jobs/${j.id}/applicants`}
                    className="flex items-center justify-between gap-3 hover:bg-[#F3F4F6]/40 rounded-xl px-3 py-2 -mx-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0B1B2B] truncate">
                        {j.title}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {j.views} views · {timeAgo(j.created_at)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        j.status === 'open'
                          ? 'success'
                          : j.status === 'filled'
                            ? 'info'
                            : 'muted'
                      }
                      className="text-[10px]"
                    >
                      {j.status}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1B2B]">
              Latest applicants
            </h2>
            <Link
              href="/dashboard/employer/applicants"
              className="text-sm text-[#0F766E] hover:underline"
            >
              View all →
            </Link>
          </div>
          {(recentApps ?? []).length === 0 ? (
            <p className="text-center text-sm text-[#6B7280] py-8">
              No applications yet. Post a job to start receiving applicants.
            </p>
          ) : (
            <ul className="divide-y divide-[rgba(11,27,43,0.06)]">
              {(recentApps ?? []).map((a) => {
                const seeker = Array.isArray(a.seeker) ? a.seeker[0] : a.seeker;
                const job = Array.isArray(a.jobs) ? a.jobs[0] : a.jobs;
                const status = APPLICATION_STATUSES.find((s) => s.value === a.status);
                return (
                  <li key={a.id} className="py-3">
                    <Link
                      href={`/dashboard/employer/jobs/${job?.id}/applicants?app=${a.id}`}
                      className="flex items-center justify-between gap-3 hover:bg-[#F3F4F6]/40 rounded-xl px-3 py-2 -mx-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0B1B2B] truncate">
                          {seeker?.full_name ?? 'Applicant'}
                        </p>
                        <p className="text-xs text-[#6B7280] truncate">
                          {job?.title} · {timeAgo(a.applied_at)}
                          {seeker?.barangay ? ` · ${seeker.barangay}` : ''}
                        </p>
                      </div>
                      <Badge className={status?.color}>{status?.label}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-6 bg-gradient-to-br from-[#0F766E]/10 to-[#F97316]/5 border-[#0F766E]/10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0F766E] text-white flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-lg font-semibold text-[#0B1B2B] mb-1">
              Hiring more people?
            </h3>
            <p className="text-sm text-[#6B7280] mb-3">
              Post another job — verified employers receive 3× more qualified applicants.
            </p>
            <Button asChild variant="primary" size="sm">
              <Link href="/dashboard/employer/jobs/new">
                Post a new job <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Card>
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
