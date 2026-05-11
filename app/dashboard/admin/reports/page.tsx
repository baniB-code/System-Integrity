import type { Metadata } from 'next';
import { Flag, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { timeAgo } from '@/lib/utils';
import { ReportActions } from './report-actions';
import type { ReportStatus } from '@/types/database';

export const metadata: Metadata = { title: 'Reports' };
export const dynamic = 'force-dynamic';

const TABS: Array<{ value: 'all' | ReportStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default async function AdminReportsPage() {
  await requireProfile(['admin']);
  const supabase = createClient();

  const { data: reports } = await supabase
    .from('reports')
    .select(
      `id, subject_type, subject_id, reason, details, status, admin_notes, created_at, resolved_at,
       reporter:profiles!reports_reporter_id_fkey(id, full_name, email)`,
    )
    .order('created_at', { ascending: false })
    .limit(200);

  type Row = {
    id: string;
    subject_type: string;
    subject_id: string;
    reason: string;
    details: string | null;
    status: ReportStatus;
    admin_notes: string | null;
    created_at: string;
    resolved_at: string | null;
    reporter: { id: string; full_name: string; email: string } | null;
  };

  const rows: Row[] = ((reports ?? []) as unknown as Row[]).map((r) => ({
    ...r,
    reporter: Array.isArray(r.reporter) ? r.reporter[0] : r.reporter,
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Reports
        </h1>
        <p className="text-sm text-[#6B7280]">
          Triage abuse reports, scams, and policy violations. Real-time impact ahead.
        </p>
      </div>

      <Tabs defaultValue="open">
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
            <ReportsList rows={t.value === 'all' ? rows : rows.filter((r) => r.status === t.value)} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function ReportsList({
  rows,
}: {
  rows: Array<{
    id: string;
    subject_type: string;
    subject_id: string;
    reason: string;
    details: string | null;
    status: ReportStatus;
    admin_notes: string | null;
    created_at: string;
    reporter: { full_name: string; email: string } | null;
  }>;
}) {
  if (rows.length === 0) {
    return (
      <Card className="p-12 text-center text-sm text-[#6B7280]">
        <ShieldCheck className="w-8 h-8 text-[#16A34A] mx-auto mb-2" />
        Nothing to triage. Healthy community.
      </Card>
    );
  }
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <Card key={r.id} className="p-5">
          <div className="flex items-start gap-3">
            <Flag className="w-4 h-4 text-[#DC2626] mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-[#0B1B2B]">{r.reason}</p>
                <Badge variant="outline">{r.subject_type}</Badge>
                <StatusBadge status={r.status} />
              </div>
              <p className="text-xs text-[#6B7280] mt-1">
                Reported by {r.reporter?.full_name ?? 'Unknown'} ({r.reporter?.email ?? '—'}) · {timeAgo(r.created_at)}
              </p>
              {r.details && (
                <p className="text-sm text-[#0B1B2B] mt-2 whitespace-pre-wrap">
                  {r.details}
                </p>
              )}
              {r.admin_notes && (
                <p className="text-xs text-[#6B7280] mt-2 italic">
                  Admin note: {r.admin_notes}
                </p>
              )}
            </div>
            <ReportActions reportId={r.id} status={r.status} adminNotes={r.admin_notes ?? ''} />
          </div>
        </Card>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: ReportStatus }) {
  if (status === 'open') return <Badge variant="danger">Open</Badge>;
  if (status === 'reviewing') return <Badge variant="warning">Reviewing</Badge>;
  if (status === 'resolved') return <Badge variant="success">Resolved</Badge>;
  return <Badge variant="muted">Dismissed</Badge>;
}
