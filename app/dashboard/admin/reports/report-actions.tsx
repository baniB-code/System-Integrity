'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, MessageSquareText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { createClient } from '@/lib/supabase/client';
import type { ReportStatus } from '@/types/database';
import { MoreHorizontal } from 'lucide-react';

export function ReportActions({
  reportId,
  status,
  adminNotes,
}: {
  reportId: string;
  status: ReportStatus;
  adminNotes: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(adminNotes);
  const [resolution, setResolution] = useState<ReportStatus | null>(null);

  const quickSet = async (s: ReportStatus, message: string) => {
    const supabase = createClient();
    const update: { status: ReportStatus; admin_notes?: string; resolved_at?: string | null } = {
      status: s,
    };
    if (s === 'resolved' || s === 'dismissed') {
      update.resolved_at = new Date().toISOString();
    }
    const { error } = await supabase.from('reports').update(update).eq('id', reportId);
    if (error) toast.error(error.message);
    else {
      toast.success(message);
      router.refresh();
    }
  };

  const saveResolution = async () => {
    if (!resolution) return;
    const supabase = createClient();
    const update = {
      status: resolution,
      admin_notes: notes || null,
      resolved_at:
        resolution === 'resolved' || resolution === 'dismissed'
          ? new Date().toISOString()
          : null,
    };
    const { error } = await supabase.from('reports').update(update).eq('id', reportId);
    if (error) toast.error(error.message);
    else {
      toast.success('Report updated');
      setOpen(false);
      router.refresh();
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#F3F4F6] flex-shrink-0">
          <MoreHorizontal className="w-4 h-4 text-[#6B7280]" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {status === 'open' && (
            <DropdownMenuItem onSelect={() => quickSet('reviewing', 'Marked as reviewing')}>
              <MessageSquareText className="w-4 h-4" /> Mark as reviewing
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onSelect={() => {
              setResolution('resolved');
              setOpen(true);
            }}
          >
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Resolve with note
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              setResolution('dismissed');
              setOpen(true);
            }}
          >
            <XCircle className="w-4 h-4 text-[#6B7280]" /> Dismiss with note
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => {
              setResolution(status);
              setOpen(true);
            }}
          >
            Edit admin note
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {resolution === 'resolved'
                ? 'Resolve report'
                : resolution === 'dismissed'
                  ? 'Dismiss report'
                  : 'Edit note'}
            </DialogTitle>
            <DialogDescription>
              Add a short internal note for your team about the action you took.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="report-notes">Admin notes</Label>
            <Textarea
              id="report-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Removed job. Sent user a warning email."
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveResolution}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
