import Link from 'next/link';
import type { Metadata } from 'next';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JobCard, type JobCardJob } from '@/components/jobs/job-card';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { JobBoardFilters } from '@/components/jobs/job-board-filters';
import { JobBoardSearch } from '@/components/jobs/job-board-search';
import { createClient } from '@/lib/supabase/server';
import { JOB_CATEGORIES, JOB_TYPES } from '@/lib/constants';
import type { JobCategory, JobType } from '@/types/database';

export const metadata: Metadata = { title: 'Find work in Zamboanga City' };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

type SearchParams = {
  q?: string;
  category?: string;
  job_type?: string;
  barangay?: string;
  remote?: string;
  sort?: 'newest' | 'salary_high' | 'salary_low';
  page?: string;
};

type JobJoinRow = JobCardJob & {
  employer_profile?: { is_verified: boolean | null } | null;
};

async function fetchJobs(params: SearchParams) {
  const supabase = createClient();
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from('jobs')
    .select(
      `id, title, category, job_type, barangay, location, is_remote,
       salary_min, salary_max, salary_period, is_featured, is_urgent, created_at,
       employer:employer_profiles!inner(company_name, company_logo_url),
       employer_profile:profiles!jobs_employer_id_fkey(is_verified)`,
      { count: 'exact' },
    )
    .eq('status', 'open');

  if (params.q) {
    const term = params.q.trim();
    if (term) {
      query = query.or(
        `title.ilike.%${term}%,description.ilike.%${term}%,subcategory.ilike.%${term}%`,
      );
    }
  }
  if (params.category) query = query.eq('category', params.category as JobCategory);
  if (params.job_type) query = query.eq('job_type', params.job_type as JobType);
  if (params.barangay) query = query.ilike('barangay', `%${params.barangay}%`);
  if (params.remote === '1') query = query.eq('is_remote', true);

  switch (params.sort) {
    case 'salary_high':
      query = query.order('salary_max', { ascending: false, nullsFirst: false });
      break;
    case 'salary_low':
      query = query.order('salary_min', { ascending: true, nullsFirst: false });
      break;
    default:
      query = query.order('is_featured', { ascending: false }).order('created_at', {
        ascending: false,
      });
  }

  const { data, count } = await query.range(from, to).returns<JobJoinRow[]>();

  return {
    jobs: (data ?? []).map((j) => ({
      ...j,
      employer: {
        ...(j.employer ?? {}),
        is_verified: j.employer_profile?.is_verified ?? null,
      },
    })) as JobCardJob[],
    count: count ?? 0,
    page,
  };
}

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const { jobs, count, page } = await fetchJobs(searchParams);
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const activeCategory = JOB_CATEGORIES.find((c) => c.slug === searchParams.category);
  const activeJobType = JOB_TYPES.find((t) => t.value === searchParams.job_type);

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col">
      <PublicHeader />

      {/* Search hero */}
      <section className="bg-white border-b border-[rgba(11,27,43,0.05)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B]">
              Find work in Zamboanga City
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              {count.toLocaleString()} open {count === 1 ? 'job' : 'jobs'} from verified local
              employers
            </p>
          </div>
          <JobBoardSearch />
        </div>
      </section>

      {/* Filters + results */}
      <section className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
          <aside>
            <div className="sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <SlidersHorizontal className="w-4 h-4 text-[#0F766E]" />
                <h2 className="font-semibold text-[#0B1B2B]">Filters</h2>
              </div>
              <JobBoardFilters />
            </div>
          </aside>

          <main>
            {/* Active filter chips */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {activeCategory && (
                <Badge variant="muted">
                  Category: {activeCategory.short}
                </Badge>
              )}
              {activeJobType && <Badge variant="muted">{activeJobType.label}</Badge>}
              {searchParams.barangay && (
                <Badge variant="muted">Barangay: {searchParams.barangay}</Badge>
              )}
              {searchParams.remote === '1' && <Badge variant="muted">Remote only</Badge>}
              {(activeCategory || activeJobType || searchParams.barangay || searchParams.remote) && (
                <Link
                  href="/jobs"
                  className="text-xs text-[#0F766E] hover:underline ml-1"
                >
                  Clear all
                </Link>
              )}
            </div>

            {jobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[rgba(11,27,43,0.15)] py-20 px-6 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mb-4">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="font-semibold text-[#0B1B2B] mb-1">No jobs match your filters</h3>
                <p className="text-sm text-[#6B7280] mb-4">
                  Try clearing some filters or searching a broader keyword.
                </p>
                <Button asChild variant="outline">
                  <Link href="/jobs">Reset filters</Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {jobs.map((j) => (
                    <JobCard key={j.id} job={j} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const p = i + 1;
                      const params = new URLSearchParams();
                      Object.entries(searchParams).forEach(([k, v]) => {
                        if (v && k !== 'page') params.set(k, String(v));
                      });
                      if (p > 1) params.set('page', String(p));
                      const href = `/jobs${params.toString() ? `?${params}` : ''}`;
                      return (
                        <Link
                          key={p}
                          href={href}
                          className={`min-w-[36px] h-9 px-3 rounded-xl inline-flex items-center justify-center text-sm transition-colors ${
                            p === page
                              ? 'bg-[#0F766E] text-white'
                              : 'hover:bg-[#F3F4F6] text-[#0B1B2B]'
                          }`}
                        >
                          {p}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
