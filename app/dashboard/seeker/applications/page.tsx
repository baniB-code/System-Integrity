import Link from 'next/link';
import type { Metadata } from 'next';
import { LayoutGrid, List } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { APPLICATION_STATUSES } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import type { ApplicationStatus } from '@/types/database';

export const metadata: Metadata = { title: 'My applications' };
export const dynamic = 'force-dynamic';

type AppRow = {
  id: string;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
  jobs: {
    id: string;
    title: string;
    category: string;
    barangay: string | null;
    location: string;
    employer:
      | { company_name: string | null; company_logo_url: string | null }
      | null;
  } | null;
};

export default async function ApplicationsPage() {
  const { profile } = await requireProfile(['seeker']);
  const supabase = createClient();

  const { data } = await supabase
    .from('applications')
    .select(
      `id, status, applied_at, updated_at,
       jobs!inner(id, title, category, barangay, location,
         employer:employer_profiles!inner(company_name, company_logo_url))`,
    )
    .eq('seeker_id', profile.id)
    .order('updated_at', { ascending: false })
    .returns<(Omit<AppRow, 'jobs'> & { jobs: AppRow['jobs'] | AppRow['jobs'][] })[]>();

  const applications: AppRow[] = (data ?? []).map((row) => ({
    ...row,
    jobs: Array.isArray(row.jobs) ? row.jobs[0] : row.jobs,
  }));

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          My applications
        </h1>
        <p className="text-sm text-[#6B7280]">
          Track every application and follow the conversation with each employer.
        </p>
      </div>

      <Tabs defaultValue="board">
        <TabsList>
          <TabsTrigger value="board">
            <LayoutGrid className="w-4 h-4 mr-1.5" /> Board
          </TabsTrigger>
          <TabsTrigger value="list">
            <List className="w-4 h-4 mr-1.5" /> List
          </TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="mt-6">
          <Board applications={applications} />
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          <ListView applications={applications} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Board({ applications }: { applications: AppRow[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {APPLICATION_STATUSES.map((s) => {
        const items = applications.filter((a) => a.status === s.value);
        return (
          <div key={s.value} className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <Badge className={s.color}>{s.label}</Badge>
              <span className="text-xs text-[#6B7280] font-medium">{items.length}</span>
            </div>
            <div className="space-y-2 min-h-[200px]">
              {items.length === 0 && (
                <Card className="p-4 border-dashed text-xs text-[#6B7280] text-center">
                  None yet
                </Card>
              )}
              {items.map((a) => (
                <Link
                  key={a.id}
                  href={`/dashboard/seeker/applications/${a.id}`}
                  className="block"
                >
                  <Card className="p-3 hover:shadow-soft-md transition-shadow">
                    <p className="text-sm font-medium text-[#0B1B2B] line-clamp-1 mb-0.5">
                      {a.jobs?.title ?? 'Untitled'}
                    </p>
                    <p className="text-xs text-[#6B7280] line-clamp-1">
                      {a.jobs?.employer?.company_name ?? '—'}
                    </p>
                    <p className="text-[10px] text-[#6B7280] mt-1.5">
                      Updated {timeAgo(a.updated_at)}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ListView({ applications }: { applications: AppRow[] }) {
  if (applications.length === 0) {
    return (
      <Card className="p-12 text-center text-sm text-[#6B7280]">
        You haven&rsquo;t applied to any jobs yet.{' '}
        <Link href="/jobs" className="text-[#0F766E] hover:underline">
          Browse the job board
        </Link>
        .
      </Card>
    );
  }
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#F3F4F6]/50 text-xs uppercase tracking-wider text-[#6B7280]">
          <tr>
            <th className="text-left px-4 py-3">Job</th>
            <th className="text-left px-4 py-3">Employer</th>
            <th className="text-left px-4 py-3">Location</th>
            <th className="text-left px-4 py-3">Applied</th>
            <th className="text-left px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[rgba(11,27,43,0.05)]">
          {applications.map((a) => {
            const status = APPLICATION_STATUSES.find((s) => s.value === a.status);
            return (
              <tr key={a.id} className="hover:bg-[#F3F4F6]/30">
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/seeker/applications/${a.id}`}
                    className="font-medium text-[#0B1B2B] hover:text-[#0F766E]"
                  >
                    {a.jobs?.title ?? 'Untitled'}
                  </Link>
                </td>
                <td className="px-4 py-3 text-[#6B7280]">
                  {a.jobs?.employer?.company_name ?? '—'}
                </td>
                <td className="px-4 py-3 text-[#6B7280]">
                  {a.jobs?.barangay ? `${a.jobs.barangay}, ` : ''}
                  {a.jobs?.location ?? ''}
                </td>
                <td className="px-4 py-3 text-[#6B7280]">{timeAgo(a.applied_at)}</td>
                <td className="px-4 py-3">
                  <Badge className={status?.color}>{status?.label ?? a.status}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
