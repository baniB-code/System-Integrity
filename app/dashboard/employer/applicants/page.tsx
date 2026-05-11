import Link from 'next/link';
import type { Metadata } from 'next';
import { Users, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { APPLICATION_STATUSES } from '@/lib/constants';
import { initials, timeAgo } from '@/lib/utils';
import type { ApplicationStatus } from '@/types/database';

export const metadata: Metadata = { title: 'All Applicants' };
export const dynamic = 'force-dynamic';

export default async function AllApplicantsPage() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();

  const { data: rows } = await supabase
    .from('applications')
    .select(
      `id, status, applied_at, cover_letter,
       seeker:profiles!applications_seeker_id_fkey(id, full_name, avatar_url, barangay, is_verified),
       job:jobs!applications_job_id_fkey(id, title)`,
    )
    .eq('employer_id', profile.id)
    .order('applied_at', { ascending: false })
    .limit(200);

  type Row = {
    id: string;
    status: ApplicationStatus;
    applied_at: string;
    cover_letter: string | null;
    seeker:
      | {
          id: string;
          full_name: string;
          avatar_url: string | null;
          barangay: string | null;
          is_verified: boolean;
        }
      | null;
    job: { id: string; title: string } | null;
  };

  const apps: Row[] = ((rows ?? []) as unknown as Row[]).map((r) => ({
    ...r,
    seeker: Array.isArray(r.seeker) ? r.seeker[0] : r.seeker,
    job: Array.isArray(r.job) ? r.job[0] : r.job,
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          All applicants
        </h1>
        <p className="text-sm text-[#6B7280]">
          Across every job you&rsquo;ve posted. Tap a row to open the full applicant
          panel.
        </p>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="all">All ({apps.length})</TabsTrigger>
          {APPLICATION_STATUSES.map((s) => (
            <TabsTrigger key={s.value} value={s.value}>
              {s.label} ({apps.filter((a) => a.status === s.value).length})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <AppList apps={apps} />
        </TabsContent>
        {APPLICATION_STATUSES.map((s) => (
          <TabsContent key={s.value} value={s.value} className="mt-4">
            <AppList apps={apps.filter((a) => a.status === s.value)} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function AppList({
  apps,
}: {
  apps: Array<{
    id: string;
    status: ApplicationStatus;
    applied_at: string;
    seeker: { full_name: string; avatar_url: string | null; barangay: string | null; is_verified: boolean } | null;
    job: { id: string; title: string } | null;
  }>;
}) {
  if (apps.length === 0) {
    return (
      <Card className="p-12 text-center text-sm text-[#6B7280]">
        <Users className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
        Nothing here yet.
      </Card>
    );
  }
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-[rgba(11,27,43,0.06)]">
        {apps.map((a) => {
          const meta = APPLICATION_STATUSES.find((s) => s.value === a.status);
          return (
            <li key={a.id}>
              <Link
                href={`/dashboard/employer/jobs/${a.job?.id ?? ''}/applicants?app=${a.id}`}
                className="flex items-center gap-3 px-5 py-4 hover:bg-[#F3F4F6]/50 transition-colors"
              >
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{initials(a.seeker?.full_name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[#0B1B2B] truncate">
                      {a.seeker?.full_name ?? 'Applicant'}
                    </p>
                    {a.seeker?.is_verified && (
                      <Badge variant="verified" className="text-[10px]">
                        ✓
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#6B7280] truncate">
                    Applied for {a.job?.title ?? '—'} · {timeAgo(a.applied_at)}
                  </p>
                </div>
                <Badge className={meta?.color}>{meta?.label}</Badge>
                <ChevronRight className="w-4 h-4 text-[#6B7280]" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
