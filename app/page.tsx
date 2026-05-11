import Link from 'next/link';
import { ChevronRight, Star, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CategoryCard } from '@/components/jobs/category-card';
import { JobCard } from '@/components/jobs/job-card';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { LandingHeroSearch } from '@/components/jobs/landing-hero-search';
import { createClient } from '@/lib/supabase/server';
import { JOB_CATEGORIES, type JobCategorySlug } from '@/lib/constants';
import type { JobCardJob } from '@/components/jobs/job-card';

export const revalidate = 60; // landing page can be cached for 60s

type JobJoinRow = JobCardJob & {
  employer_profile?: { is_verified: boolean | null } | null;
};

async function getFeaturedJobs(): Promise<JobCardJob[]> {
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
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(6)
    .returns<JobJoinRow[]>();

  return (data ?? []).map((j) => ({
    ...j,
    employer: { ...(j.employer ?? {}), is_verified: j.employer_profile?.is_verified ?? null },
  }));
}

async function getCategoryCounts(): Promise<Record<JobCategorySlug, number>> {
  const supabase = createClient();
  const { data } = await supabase
    .from('jobs')
    .select('category')
    .eq('status', 'open')
    .returns<{ category: JobCategorySlug }[]>();
  const counts = { digital: 0, service: 0, blue_collar: 0, white_collar: 0 } as Record<
    JobCategorySlug,
    number
  >;
  for (const row of data ?? []) counts[row.category] = (counts[row.category] ?? 0) + 1;
  return counts;
}

const TESTIMONIALS = [
  {
    name: 'Maria Santos',
    role: 'Virtual Assistant · Tetuan',
    avatar: 'MS',
    text: 'Found my dream remote job in just 3 days! ZamboWorks made it easy to connect with local employers.',
    rating: 5,
  },
  {
    name: 'Juan Dela Cruz',
    role: 'Electrician · Putik',
    avatar: 'JD',
    text: 'As a skilled tradesman, I get consistent project offers. The platform is simple and trustworthy.',
    rating: 5,
  },
  {
    name: 'Sarah Reyes',
    role: 'SME Owner · Tumaga',
    avatar: 'SR',
    text: 'Hired 5 amazing employees through ZamboWorks. The verification process gives me peace of mind.',
    rating: 5,
  },
];

export default async function LandingPage() {
  const [featuredJobs, counts] = await Promise.all([
    getFeaturedJobs().catch(() => [] as JobCardJob[]),
    getCategoryCounts().catch(
      () =>
        ({ digital: 0, service: 0, blue_collar: 0, white_collar: 0 }) as Record<
          JobCategorySlug,
          number
        >,
    ),
  ]);

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col">
      <PublicHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F766E]/5 via-white to-[#F97316]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-soft mb-6">
              <span aria-hidden>🇵🇭</span>
              <span className="text-sm text-[#0F766E] font-medium">
                Maayong adlaw! Welcome to ZamboWorks
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-[#0B1B2B] mb-6 leading-tight text-balance">
              Hire and get hired in{' '}
              <span className="text-[#0F766E]">Zamboanga City</span>
            </h1>
            <p className="text-lg md:text-xl text-[#6B7280] mb-10 max-w-2xl mx-auto">
              Your local portal connecting job seekers with employers. From remote gigs to
              on-site work, find opportunities right in your barangay.
            </p>

            <LandingHeroSearch />

            <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-[#6B7280]">
              <span>Popular:</span>
              {['Virtual Assistant', 'Cashier', 'Driver', 'Electrician', 'Data Encoder'].map(
                (p) => (
                  <Link
                    key={p}
                    href={`/jobs?q=${encodeURIComponent(p)}`}
                    className="px-3 py-1 bg-white rounded-full hover:bg-[#0F766E]/10 transition-colors"
                  >
                    {p}
                  </Link>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-[#0B1B2B] mb-3">
              Browse by Category
            </h2>
            <p className="text-[#6B7280]">
              Find opportunities across every sector in Zamboanga City
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {JOB_CATEGORIES.map((cat) => (
              <CategoryCard
                key={cat.slug}
                slug={cat.slug}
                title={cat.title}
                description={cat.description}
                color={cat.color}
                jobCount={counts[cat.slug] ?? 0}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 bg-[#FAFAF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-[#0B1B2B] mb-3">How It Works</h2>
            <p className="text-[#6B7280]">Get started in three simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Create Your Profile',
                description:
                  "Sign up and verify your email. Build your profile with skills, experience, and what you're looking for.",
              },
              {
                step: '2',
                title: 'Browse & Apply',
                description:
                  'Explore jobs in your barangay or across the city. Apply with one click and track every application.',
              },
              {
                step: '3',
                title: 'Get Hired',
                description:
                  'Connect with employers, interview, and land your next opportunity. Get notified via Email and SMS.',
              },
            ].map((item) => (
              <Card key={item.step} className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-[#0F766E] text-white flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-[#0B1B2B] mb-3">{item.title}</h3>
                <p className="text-[#6B7280]">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured jobs */}
      {featuredJobs.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#0B1B2B] mb-2">
                  Featured Jobs
                </h2>
                <p className="text-[#6B7280]">
                  Hand-picked opportunities from verified local employers
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/jobs">
                  View All Jobs <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.map((j) => (
                <JobCard key={j.id} job={j} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="py-16 bg-[#FAFAF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-[#0B1B2B] mb-3">
              What our users say
            </h2>
            <p className="text-[#6B7280]">
              Join thousands of Zamboangueños finding meaningful work
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <Card key={i} className="p-6">
                <div className="flex gap-1 mb-4" aria-label={`${t.rating} stars`}>
                  {Array.from({ length: t.rating }).map((_, k) => (
                    <Star key={k} className="w-4 h-4 fill-[#F5C26B] text-[#F5C26B]" />
                  ))}
                </div>
                <p className="text-[#0B1B2B] mb-6">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0F766E] text-white flex items-center justify-center font-semibold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-[#0B1B2B]">{t.name}</p>
                    <p className="text-sm text-[#6B7280]">{t.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-[#0F766E] to-[#0F766E]/80 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Ready to find your next opportunity?
          </h2>
          <p className="text-lg text-white/90 mb-8">
            Join ZamboWorks today and connect with employers in your community
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="accent" size="lg">
              <Link href="/signup/seeker">Sign Up as Job Seeker</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/signup/employer">Post a Job (Employers)</Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>100% Free to Apply</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>Email Verified Users</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>SMS Notifications</span>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
