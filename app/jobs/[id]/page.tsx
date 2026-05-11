import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MapPin, Briefcase, Clock, Wifi, Building, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { JobCard, type JobCardJob } from '@/components/jobs/job-card';
import { ApplyBar } from '@/components/jobs/apply-bar';
import { createClient } from '@/lib/supabase/server';
import { JOB_CATEGORIES, JOB_TYPES, SALARY_PERIODS } from '@/lib/constants';
import { formatSalary, timeAgo } from '@/lib/utils';
import type { JobRow, EmployerProfileRow, ProfileRow } from '@/types/database';

export const dynamic = 'force-dynamic';

type JobDetail = JobRow & {
  employer_company: Pick<EmployerProfileRow, 'company_name' | 'company_description' | 'company_logo_url' | 'website' | 'industry'> | null;
  employer_profile: Pick<ProfileRow, 'id' | 'full_name' | 'is_verified' | 'barangay'> | null;
};

async function getJob(id: string): Promise<JobDetail | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('jobs')
    .select(
      `*,
       employer_company:employer_profiles!inner(company_name, company_description, company_logo_url, website, industry),
       employer_profile:profiles!jobs_employer_id_fkey(id, full_name, is_verified, barangay)`,
    )
    .eq('id', id)
    .maybeSingle<JobDetail>();
  return data ?? null;
}

async function getSimilarJobs(job: JobDetail): Promise<JobCardJob[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('jobs')
    .select(
      `id, title, category, job_type, barangay, location, is_remote,
       salary_min, salary_max, salary_period, is_featured, is_urgent, created_at,
       employer:employer_profiles!inner(company_name, company_logo_url),
       employer_profile:profiles!jobs_employer_id_fkey(is_verified)`,
    )
    .eq('status', 'open')
    .eq('category', job.category)
    .neq('id', job.id)
    .limit(3)
    .returns<(JobCardJob & { employer_profile?: { is_verified: boolean | null } | null })[]>();

  return (data ?? []).map((j) => ({
    ...j,
    employer: { ...(j.employer ?? {}), is_verified: j.employer_profile?.is_verified ?? null },
  }));
}

async function getCurrentApplication(jobId: string, userId: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('applications')
    .select('id, status')
    .eq('job_id', jobId)
    .eq('seeker_id', userId)
    .maybeSingle<{ id: string; status: string }>();
  return data ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const job = await getJob(params.id);
  if (!job) return { title: 'Job not found' };
  return {
    title: `${job.title} · ${job.employer_company?.company_name ?? 'Employer'}`,
    description: job.description.slice(0, 160),
  };
}

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const job = await getJob(params.id);
  if (!job) notFound();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let currentRole: string | null = null;
  let existingApplication: { id: string; status: string } | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle<{ role: string }>();
    currentRole = profile?.role ?? null;
    if (currentRole === 'seeker') {
      existingApplication = await getCurrentApplication(job.id, user.id);
    }
  }

  const similar = await getSimilarJobs(job);

  const category = JOB_CATEGORIES.find((c) => c.slug === job.category);
  const jobType = JOB_TYPES.find((t) => t.value === job.job_type);
  const periodShort = SALARY_PERIODS.find((p) => p.value === job.salary_period)?.short;

  // Bump view counter (best-effort, fire-and-forget).
  supabase.rpc('increment_job_views', { p_job_id: job.id }).then(() => {});

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col">
      <PublicHeader />

      <main className="flex-1 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/jobs"
            className="text-sm text-[#6B7280] hover:text-[#0F766E] mb-6 inline-block"
          >
            ← Back to jobs
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
            {/* Main content */}
            <div className="space-y-6">
              <Card className="p-6 md:p-8">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex gap-4 flex-1 min-w-0">
                    {job.employer_company?.company_logo_url ? (
                      <img
                        src={job.employer_company.company_logo_url}
                        alt=""
                        className="w-16 h-16 rounded-2xl object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-[#F3F4F6] flex items-center justify-center flex-shrink-0">
                        <Building className="w-8 h-8 text-[#6B7280]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        {job.is_featured && <Badge variant="accent">Featured</Badge>}
                        {job.is_urgent && <Badge variant="warning">Urgent hire</Badge>}
                        <Badge variant="outline">{category?.short ?? job.category}</Badge>
                      </div>
                      <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
                        {job.title}
                      </h1>
                      <div className="flex items-center gap-2 text-sm text-[#6B7280] flex-wrap">
                        <span className="text-[#0B1B2B] font-medium">
                          {job.employer_company?.company_name ?? 'Local Employer'}
                        </span>
                        {job.employer_profile?.is_verified && (
                          <Badge variant="verified" className="text-[10px]">
                            ✓ Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-[rgba(11,27,43,0.06)]">
                  <Stat
                    icon={<MapPin className="w-4 h-4" />}
                    label="Location"
                    value={
                      <span>
                        {job.barangay ? `${job.barangay}, ` : ''}
                        {job.location}
                        {job.is_remote && (
                          <span className="inline-flex items-center gap-1 text-[#0F766E] ml-2">
                            <Wifi className="w-3.5 h-3.5" />
                            Remote
                          </span>
                        )}
                      </span>
                    }
                  />
                  <Stat
                    icon={<Briefcase className="w-4 h-4" />}
                    label="Job type"
                    value={jobType?.label ?? job.job_type}
                  />
                  <Stat
                    icon={<span className="text-[#0F766E]">₱</span>}
                    label="Compensation"
                    value={
                      <span className="text-[#0F766E] font-semibold">
                        {formatSalary(job.salary_min, job.salary_max, periodShort?.replace('/', '') ?? null)}
                      </span>
                    }
                  />
                  <Stat
                    icon={<Clock className="w-4 h-4" />}
                    label="Posted"
                    value={timeAgo(job.created_at)}
                  />
                </div>

                <section className="prose prose-sm max-w-none mt-6">
                  <h2 className="font-display text-lg font-semibold text-[#0B1B2B] mb-2">
                    About the role
                  </h2>
                  <p className="text-[#0B1B2B] whitespace-pre-wrap leading-relaxed">
                    {job.description}
                  </p>
                </section>

                {job.requirements && (
                  <section className="mt-6">
                    <h2 className="font-display text-lg font-semibold text-[#0B1B2B] mb-2">
                      Requirements
                    </h2>
                    <p className="text-[#0B1B2B] whitespace-pre-wrap leading-relaxed">
                      {job.requirements}
                    </p>
                  </section>
                )}

                {job.subcategory && (
                  <section className="mt-6">
                    <Badge variant="muted">{job.subcategory}</Badge>
                  </section>
                )}
              </Card>

              {/* Similar jobs */}
              {similar.length > 0 && (
                <section>
                  <h2 className="font-display text-lg font-semibold text-[#0B1B2B] mb-4">
                    Similar jobs
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {similar.map((j) => (
                      <JobCard key={j.id} job={j} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sticky sidebar */}
            <aside className="lg:sticky lg:top-24 lg:self-start space-y-4">
              <ApplyBar
                jobId={job.id}
                jobTitle={job.title}
                signedIn={Boolean(user)}
                role={currentRole}
                emailVerified={Boolean(user?.email_confirmed_at) || !user}
                existingApplication={existingApplication}
              />

              {/* Employer mini-card */}
              {job.employer_company && (
                <Card className="p-5">
                  <h3 className="text-xs uppercase tracking-wider text-[#6B7280] mb-3">
                    About the employer
                  </h3>
                  <div className="flex items-center gap-3 mb-3">
                    {job.employer_company.company_logo_url ? (
                      <img
                        src={job.employer_company.company_logo_url}
                        alt=""
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#F3F4F6] flex items-center justify-center">
                        <Building className="w-6 h-6 text-[#6B7280]" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-[#0B1B2B]">
                        {job.employer_company.company_name}
                      </p>
                      {job.employer_company.industry && (
                        <p className="text-xs text-[#6B7280]">{job.employer_company.industry}</p>
                      )}
                    </div>
                  </div>
                  {job.employer_company.company_description && (
                    <p className="text-sm text-[#6B7280] line-clamp-4">
                      {job.employer_company.company_description}
                    </p>
                  )}
                  {job.employer_profile?.is_verified && (
                    <div className="flex items-center gap-2 mt-3 text-xs text-[#16A34A]">
                      <ShieldCheck className="w-4 h-4" />
                      Verified employer
                    </div>
                  )}
                </Card>
              )}

              <Card className="p-5 bg-[#0F766E]/5 border-[#0F766E]/10">
                <h3 className="text-sm font-semibold text-[#0B1B2B] mb-1">
                  Tip from ZamboWorks
                </h3>
                <p className="text-xs text-[#0B1B2B]/80">
                  Personalised cover letters that mention your barangay and relevant experience
                  get <strong>3× more responses</strong>. Keep it short and specific.
                </p>
              </Card>
            </aside>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#6B7280] mb-1">
        <span className="text-[#0F766E]">{icon}</span>
        {label}
      </div>
      <div className="text-sm text-[#0B1B2B]">{value}</div>
    </div>
  );
}
