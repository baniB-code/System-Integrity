import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { JOB_TYPES, APPLICATION_STATUSES } from '@/lib/constants';
import { formatSalary } from '@/lib/utils';
import { ApplicantsBoard } from '@/components/employer/applicants-board';

export const metadata: Metadata = { title: 'Applicants' };
export const dynamic = 'force-dynamic';

export default async function ApplicantsPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { app?: string };
}) {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();

  const { data: job } = await supabase
    .from('jobs')
    .select('id, title, status, job_type, salary_min, salary_max, salary_period, barangay, is_remote')
    .eq('id', params.id)
    .eq('employer_id', profile.id)
    .maybeSingle();

  if (!job) notFound();

  const { data: applications } = await supabase
    .from('applications')
    .select(
      `id, status, status_note, cover_letter, resume_url, applied_at, updated_at,
       seeker:profiles!applications_seeker_id_fkey(id, full_name, email, phone, barangay, avatar_url, is_verified),
       seeker_details:seeker_profiles!applications_seeker_id_fkey(headline, skills, experience, portfolio_url, resume_url)`,
    )
    .eq('job_id', job.id)
    .order('applied_at', { ascending: false });

  const jobType = JOB_TYPES.find((t) => t.value === job.job_type);

  return (
    <div className="space-y-6 max-w-7xl">
      <Link
        href="/dashboard/employer/jobs"
        className="inline-flex items-center gap-1 text-sm text-[#6B7280] hover:text-[#0F766E]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to listings
      </Link>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold text-[#0B1B2B]">
              {job.title}
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              {jobType?.label} ·{' '}
              {job.is_remote ? 'Remote' : job.barangay ?? 'Zamboanga City'} ·{' '}
              {formatSalary(job.salary_min, job.salary_max, job.salary_period)}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1 text-[#6B7280]">
              <Users className="w-4 h-4" /> {(applications ?? []).length} applicant
              {(applications ?? []).length === 1 ? '' : 's'}
            </span>
            <Badge
              variant={
                job.status === 'open' ? 'success' : job.status === 'filled' ? 'info' : 'muted'
              }
            >
              {job.status}
            </Badge>
          </div>
        </div>
      </Card>

      <ApplicantsBoard
        jobId={job.id}
        jobTitle={job.title}
        applications={(applications ?? []).map((a) => ({
          ...a,
          seeker: Array.isArray(a.seeker) ? a.seeker[0] : a.seeker,
          seeker_details: Array.isArray(a.seeker_details)
            ? a.seeker_details[0]
            : a.seeker_details,
        }))}
        initialOpenId={searchParams.app}
      />
    </div>
  );
}
