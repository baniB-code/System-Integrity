import Link from 'next/link';
import type { Metadata } from 'next';
import { Plus, Eye, Users, MoreHorizontal } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { JOB_TYPES } from '@/lib/constants';
import { timeAgo, formatSalary } from '@/lib/utils';
import { JobActionsMenu } from '@/components/employer/job-actions-menu';

export const metadata: Metadata = { title: 'My job listings' };
export const dynamic = 'force-dynamic';

export default async function EmployerJobsPage() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();

  const { data: jobs } = await supabase
    .from('jobs')
    .select('id, title, status, job_type, salary_min, salary_max, salary_period, views, created_at, barangay, is_remote')
    .eq('employer_id', profile.id)
    .order('created_at', { ascending: false });

  // Applicant counts per job
  const ids = (jobs ?? []).map((j) => j.id);
  let countMap: Record<string, number> = {};
  if (ids.length > 0) {
    const { data: counts } = await supabase
      .from('applications')
      .select('job_id')
      .in('job_id', ids);
    countMap = (counts ?? []).reduce(
      (acc, row) => {
        acc[row.job_id] = (acc[row.job_id] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
            My job listings
          </h1>
          <p className="text-sm text-[#6B7280]">
            Manage your open positions and review applicants.
          </p>
        </div>
        <Button asChild variant="accent">
          <Link href="/dashboard/employer/jobs/new">
            <Plus className="w-4 h-4" /> Post a job
          </Link>
        </Button>
      </div>

      {(jobs ?? []).length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-sm text-[#6B7280] mb-4">
            You haven&rsquo;t posted any jobs yet.
          </p>
          <Button asChild variant="accent">
            <Link href="/dashboard/employer/jobs/new">Post your first job</Link>
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F3F4F6]/50 text-xs uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="text-left px-4 py-3">Job</th>
                  <th className="text-left px-4 py-3">Type</th>
                  <th className="text-left px-4 py-3">Compensation</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Applicants</th>
                  <th className="text-left px-4 py-3">Views</th>
                  <th className="text-left px-4 py-3">Posted</th>
                  <th className="text-right px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(11,27,43,0.05)]">
                {(jobs ?? []).map((j) => {
                  const jobType = JOB_TYPES.find((t) => t.value === j.job_type);
                  return (
                    <tr key={j.id} className="hover:bg-[#F3F4F6]/30">
                      <td className="px-4 py-3 max-w-xs">
                        <Link
                          href={`/dashboard/employer/jobs/${j.id}/applicants`}
                          className="font-medium text-[#0B1B2B] hover:text-[#0F766E]"
                        >
                          {j.title}
                        </Link>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          {j.is_remote ? 'Remote' : j.barangay ?? 'Zamboanga City'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#6B7280]">{jobType?.label}</td>
                      <td className="px-4 py-3 text-[#0F766E] font-medium">
                        {formatSalary(j.salary_min, j.salary_max, j.salary_period)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            j.status === 'open'
                              ? 'success'
                              : j.status === 'filled'
                                ? 'info'
                                : 'muted'
                          }
                        >
                          {j.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#6B7280]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> {countMap[j.id] ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#6B7280]">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {j.views}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#6B7280] whitespace-nowrap">
                        {timeAgo(j.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <JobActionsMenu jobId={j.id} status={j.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
