import Link from 'next/link';
import type { Metadata } from 'next';
import { ExternalLink, Eye } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { timeAgo, formatSalary } from '@/lib/utils';
import { JobModerationActions } from './job-moderation-actions';
import type { JobStatus } from '@/types/database';

export const metadata: Metadata = { title: 'Job moderation' };
export const dynamic = 'force-dynamic';

const TABS: Array<{ value: 'all' | JobStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending_review', label: 'Pending review' },
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
  { value: 'filled', label: 'Filled' },
];

export default async function AdminJobsPage() {
  await requireProfile(['admin']);
  const supabase = createClient();

  const { data: jobs } = await supabase
    .from('jobs')
    .select(
      `id, title, status, category, job_type, barangay, is_remote, salary_min, salary_max, salary_period, created_at, views,
       employer:profiles!jobs_employer_id_fkey(id, full_name, email, is_verified)`,
    )
    .order('created_at', { ascending: false })
    .limit(200);

  type Row = {
    id: string;
    title: string;
    status: JobStatus;
    category: string;
    job_type: string;
    barangay: string | null;
    is_remote: boolean;
    salary_min: number | null;
    salary_max: number | null;
    salary_period: 'hour' | 'day' | 'week' | 'month' | 'project' | null;
    created_at: string;
    views: number;
    employer: { id: string; full_name: string; email: string; is_verified: boolean } | null;
  };

  const rows: Row[] = ((jobs ?? []) as unknown as Row[]).map((j) => ({
    ...j,
    employer: Array.isArray(j.employer) ? j.employer[0] : j.employer,
  }));

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Job moderation
        </h1>
        <p className="text-sm text-[#6B7280]">
          Approve listings, take down anything sketchy. The marketplace is only as
          trusted as the worst job on it.
        </p>
      </div>

      <Tabs defaultValue="pending_review">
        <TabsList className="flex flex-wrap h-auto gap-1">
          {TABS.map((t) => {
            const n = t.value === 'all' ? rows.length : rows.filter((r) => r.status === t.value).length;
            return (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label} ({n})
              </TabsTrigger>
            );
          })}
        </TabsList>

        {TABS.map((t) => (
          <TabsContent key={t.value} value={t.value} className="mt-4">
            <JobsList rows={t.value === 'all' ? rows : rows.filter((r) => r.status === t.value)} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function JobsList({
  rows,
}: {
  rows: Array<{
    id: string;
    title: string;
    status: JobStatus;
    created_at: string;
    views: number;
    barangay: string | null;
    is_remote: boolean;
    salary_min: number | null;
    salary_max: number | null;
    salary_period: 'hour' | 'day' | 'week' | 'month' | 'project' | null;
    employer: { id: string; full_name: string; email: string; is_verified: boolean } | null;
  }>;
}) {
  if (rows.length === 0) {
    return (
      <Card className="p-12 text-center text-sm text-[#6B7280]">
        Nothing in this bucket.
      </Card>
    );
  }
  return (
    <div className="space-y-2">
      {rows.map((j) => (
        <Card key={j.id} className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/jobs/${j.id}`}
                  target="_blank"
                  className="font-medium text-[#0B1B2B] hover:text-[#0F766E] truncate"
                >
                  {j.title}
                </Link>
                <StatusBadge status={j.status} />
              </div>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {j.employer?.full_name ?? 'Unknown'} ·{' '}
                {j.is_remote ? 'Remote' : j.barangay ?? 'Zamboanga'} ·{' '}
                {formatSalary(j.salary_min, j.salary_max, j.salary_period)} ·{' '}
                <Eye className="inline w-3 h-3" /> {j.views} ·{' '}
                {timeAgo(j.created_at)}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href={`/jobs/${j.id}`}
                target="_blank"
                className="text-xs inline-flex items-center gap-1 text-[#0F766E] hover:underline"
              >
                <ExternalLink className="w-3 h-3" /> View
              </Link>
              <JobModerationActions jobId={j.id} status={j.status} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: JobStatus }) {
  if (status === 'open') return <Badge variant="success">Open</Badge>;
  if (status === 'pending_review') return <Badge variant="warning">Pending</Badge>;
  if (status === 'filled') return <Badge variant="info">Filled</Badge>;
  if (status === 'closed') return <Badge variant="muted">Closed</Badge>;
  return <Badge variant="outline">{status}</Badge>;
}
