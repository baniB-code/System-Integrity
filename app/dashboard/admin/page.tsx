import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Users,
  Briefcase,
  Flag,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { timeAgo } from '@/lib/utils';

export const metadata: Metadata = { title: 'Admin' };
export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  await requireProfile(['admin']);
  const supabase = createClient();

  const [
    { count: seekers },
    { count: employers },
    { count: openJobs },
    { count: pendingJobs },
    { count: openReports },
    { count: hires },
    { data: recentReports },
    { data: recentJobs },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'seeker'),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'employer'),
    supabase
      .from('jobs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'open'),
    supabase
      .from('jobs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending_review'),
    supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .in('status', ['open', 'reviewing']),
    supabase
      .from('applications')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'hired'),
    supabase
      .from('reports')
      .select('id, subject_type, reason, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('jobs')
      .select('id, title, status, created_at, employer:profiles!jobs_employer_id_fkey(full_name)')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const stats = [
    { label: 'Total seekers', value: seekers ?? 0, icon: Users, color: 'text-[#0F766E]' },
    { label: 'Total employers', value: employers ?? 0, icon: Users, color: 'text-[#F97316]' },
    { label: 'Open jobs', value: openJobs ?? 0, icon: Briefcase, color: 'text-[#2563EB]' },
    {
      label: 'Pending review',
      value: pendingJobs ?? 0,
      icon: Briefcase,
      color: 'text-[#EAB308]',
    },
    { label: 'Open reports', value: openReports ?? 0, icon: Flag, color: 'text-[#DC2626]' },
    { label: 'Total hires', value: hires ?? 0, icon: CheckCircle2, color: 'text-[#16A34A]' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          ZamboWorks admin
        </h1>
        <p className="text-sm text-[#6B7280]">
          A live pulse on the marketplace. Keep things healthy. 🚀
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-4">
              <Icon className={`w-5 h-5 ${s.color} mb-2`} />
              <p className="font-display text-2xl font-bold text-[#0B1B2B]">{s.value}</p>
              <p className="text-xs text-[#6B7280] mt-0.5">{s.label}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0F766E]" />
              <h2 className="font-semibold text-[#0B1B2B]">Recent jobs</h2>
            </div>
            <Link
              href="/dashboard/admin/jobs"
              className="text-xs text-[#0F766E] hover:underline inline-flex items-center gap-1"
            >
              All jobs <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {(recentJobs ?? []).length === 0 ? (
            <p className="text-sm text-[#6B7280] text-center py-6">No jobs yet.</p>
          ) : (
            <ul className="space-y-2">
              {(recentJobs ?? []).map((j) => {
                const emp = Array.isArray(j.employer) ? j.employer[0] : j.employer;
                return (
                  <li
                    key={j.id}
                    className="flex items-center justify-between gap-2 py-2 border-b border-[rgba(11,27,43,0.06)] last:border-0"
                  >
                    <Link
                      href={`/jobs/${j.id}`}
                      target="_blank"
                      className="text-sm font-medium text-[#0B1B2B] hover:text-[#0F766E] truncate flex-1"
                    >
                      {j.title}
                    </Link>
                    <span className="text-xs text-[#6B7280] truncate hidden sm:inline">
                      {emp?.full_name ?? '—'}
                    </span>
                    <StatusBadge status={j.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-[#DC2626]" />
              <h2 className="font-semibold text-[#0B1B2B]">Recent reports</h2>
            </div>
            <Link
              href="/dashboard/admin/reports"
              className="text-xs text-[#0F766E] hover:underline inline-flex items-center gap-1"
            >
              All reports <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {(recentReports ?? []).length === 0 ? (
            <p className="text-sm text-[#6B7280] text-center py-6">
              <TrendingUp className="w-6 h-6 text-[#16A34A] mx-auto mb-2" />
              Nothing flagged. Healthy marketplace.
            </p>
          ) : (
            <ul className="space-y-2">
              {(recentReports ?? []).map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-2 py-2 border-b border-[rgba(11,27,43,0.06)] last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0B1B2B] truncate">
                      {r.reason}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {r.subject_type} · {timeAgo(r.created_at)}
                    </p>
                  </div>
                  <Badge variant={r.status === 'open' ? 'danger' : 'muted'}>
                    {r.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'open') return <Badge variant="success">Open</Badge>;
  if (status === 'pending_review') return <Badge variant="warning">Review</Badge>;
  if (status === 'filled') return <Badge variant="info">Filled</Badge>;
  return <Badge variant="muted">{status}</Badge>;
}
