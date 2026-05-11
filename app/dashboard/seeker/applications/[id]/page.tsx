import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Building, MapPin, Briefcase, ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { APPLICATION_STATUSES, JOB_TYPES } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import type { ApplicationStatus } from '@/types/database';

export const metadata: Metadata = { title: 'Application' };
export const dynamic = 'force-dynamic';

export default async function ApplicationDetail({ params }: { params: { id: string } }) {
  const { profile } = await requireProfile(['seeker']);
  const supabase = createClient();

  const { data: app } = await supabase
    .from('applications')
    .select(
      `id, status, status_note, cover_letter, applied_at, updated_at,
       jobs!inner(id, title, description, requirements, job_type, category, location, barangay,
         employer:employer_profiles!inner(company_name, company_logo_url, industry))`,
    )
    .eq('id', params.id)
    .eq('seeker_id', profile.id)
    .maybeSingle();

  if (!app) notFound();
  const job = Array.isArray(app.jobs) ? app.jobs[0] : app.jobs;
  const employer = Array.isArray(job?.employer) ? job?.employer[0] : job?.employer;

  const { data: events } = await supabase
    .from('application_events')
    .select('id, from_status, to_status, note, created_at')
    .eq('application_id', app.id)
    .order('created_at', { ascending: true });

  const statusMeta = APPLICATION_STATUSES.find((s) => s.value === app.status);
  const jobType = JOB_TYPES.find((t) => t.value === job?.job_type);

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/dashboard/seeker/applications"
        className="inline-flex items-center gap-1 text-sm text-[#6B7280] hover:text-[#0F766E]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to applications
      </Link>

      <Card className="p-6">
        <div className="flex items-start gap-4 mb-4">
          {employer?.company_logo_url ? (
            <img
              src={employer.company_logo_url}
              alt=""
              className="w-14 h-14 rounded-xl object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-[#F3F4F6] flex items-center justify-center">
              <Building className="w-7 h-7 text-[#6B7280]" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-xl md:text-2xl font-bold text-[#0B1B2B]">
              {job?.title}
            </h1>
            <p className="text-sm text-[#6B7280]">
              {employer?.company_name}
              {employer?.industry ? ` · ${employer.industry}` : ''}
            </p>
          </div>
          <Badge className={statusMeta?.color}>{statusMeta?.label ?? app.status}</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm text-[#6B7280] py-4 border-y border-[rgba(11,27,43,0.06)]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            {job?.barangay ? `${job.barangay}, ` : ''}
            {job?.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="w-4 h-4" />
            {jobType?.label ?? job?.job_type}
          </span>
          <Link
            href={`/jobs/${job?.id}`}
            className="text-[#0F766E] hover:underline justify-self-start sm:justify-self-end"
          >
            View public listing →
          </Link>
        </div>

        {app.cover_letter && (
          <section className="pt-4">
            <h2 className="font-semibold text-sm uppercase tracking-wider text-[#6B7280] mb-2">
              Your cover letter
            </h2>
            <p className="text-sm text-[#0B1B2B] whitespace-pre-wrap">{app.cover_letter}</p>
          </section>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-semibold text-[#0B1B2B] mb-4">
          Status timeline
        </h2>
        <ol className="relative border-l border-[rgba(11,27,43,0.1)] ml-2 space-y-6">
          {(events ?? []).map((e) => {
            const sMeta = APPLICATION_STATUSES.find((s) => s.value === (e.to_status as ApplicationStatus));
            return (
              <li key={e.id} className="ml-6">
                <span className="absolute -left-2 w-4 h-4 rounded-full bg-[#0F766E] border-2 border-white" />
                <div className="flex items-center gap-2 mb-1">
                  <Badge className={sMeta?.color}>{sMeta?.label ?? e.to_status}</Badge>
                  <span className="text-xs text-[#6B7280]">{timeAgo(e.created_at)}</span>
                </div>
                {e.note && <p className="text-sm text-[#0B1B2B] mt-1">{e.note}</p>}
              </li>
            );
          })}
        </ol>
        {(events ?? []).length === 0 && (
          <p className="text-sm text-[#6B7280]">No updates yet.</p>
        )}
      </Card>
    </div>
  );
}
