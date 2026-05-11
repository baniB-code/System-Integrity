'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Users, ExternalLink, Pause, Play, Trash } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { createClient } from '@/lib/supabase/client';
import type { JobStatus } from '@/types/database';

export function JobActionsMenu({
  jobId,
  status,
}: {
  jobId: string;
  status: JobStatus;
}) {
  const router = useRouter();

  const setStatus = async (newStatus: JobStatus) => {
    const supabase = createClient();
    const { error } = await supabase.from('jobs').update({ status: newStatus }).eq('id', jobId);
    if (error) toast.error(error.message);
    else {
      toast.success(`Job ${newStatus === 'open' ? 'reopened' : 'closed'}`);
      router.refresh();
    }
  };

  const remove = async () => {
    if (!confirm('Delete this job? This cannot be undone.')) return;
    const supabase = createClient();
    const { error } = await supabase.from('jobs').delete().eq('id', jobId);
    if (error) toast.error(error.message);
    else {
      toast.success('Job deleted');
      router.refresh();
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#F3F4F6]">
        <MoreHorizontal className="w-4 h-4 text-[#6B7280]" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/dashboard/employer/jobs/${jobId}/applicants`}>
            <Users className="w-4 h-4" /> View applicants
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/jobs/${jobId}`} target="_blank">
            <ExternalLink className="w-4 h-4" /> Public listing
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {status === 'open' ? (
          <DropdownMenuItem onSelect={() => setStatus('closed')}>
            <Pause className="w-4 h-4" /> Close job
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => setStatus('open')}>
            <Play className="w-4 h-4" /> Reopen job
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={remove}
          className="text-[#DC2626] focus:text-[#DC2626]"
        >
          <Trash className="w-4 h-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
