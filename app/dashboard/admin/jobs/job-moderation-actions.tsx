'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { MoreHorizontal, CheckCircle2, XCircle, Pause, Trash, Play } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { createClient } from '@/lib/supabase/client';
import type { JobStatus } from '@/types/database';

export function JobModerationActions({
  jobId,
  status,
}: {
  jobId: string;
  status: JobStatus;
}) {
  const router = useRouter();

  const setStatus = async (newStatus: JobStatus, message: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('jobs').update({ status: newStatus }).eq('id', jobId);
    if (error) toast.error(error.message);
    else {
      toast.success(message);
      router.refresh();
    }
  };

  const remove = async () => {
    if (!confirm('Delete this job permanently? This cannot be undone.')) return;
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
        {status === 'pending_review' && (
          <DropdownMenuItem onSelect={() => setStatus('open', 'Job approved')}>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Approve
          </DropdownMenuItem>
        )}
        {status === 'open' && (
          <DropdownMenuItem onSelect={() => setStatus('closed', 'Job closed')}>
            <Pause className="w-4 h-4" /> Close
          </DropdownMenuItem>
        )}
        {(status === 'closed' || status === 'filled') && (
          <DropdownMenuItem onSelect={() => setStatus('open', 'Job reopened')}>
            <Play className="w-4 h-4" /> Reopen
          </DropdownMenuItem>
        )}
        {status === 'pending_review' && (
          <DropdownMenuItem onSelect={() => setStatus('closed', 'Job rejected')}>
            <XCircle className="w-4 h-4 text-[#DC2626]" /> Reject
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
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
