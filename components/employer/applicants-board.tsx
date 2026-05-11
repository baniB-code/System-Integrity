'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Mail,
  Phone,
  MapPin,
  FileText,
  ExternalLink,
  ShieldCheck,
  X,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { APPLICATION_STATUSES } from '@/lib/constants';
import { initials, timeAgo } from '@/lib/utils';
import type { ApplicationStatus } from '@/types/database';

type Applicant = {
  id: string;
  status: ApplicationStatus;
  status_note: string | null;
  cover_letter: string | null;
  resume_url: string | null;
  applied_at: string;
  updated_at: string;
  seeker:
    | {
        id: string;
        full_name: string;
        email: string;
        phone: string | null;
        barangay: string | null;
        is_verified: boolean;
        avatar_url: string | null;
      }
    | null;
  seeker_details:
    | {
        headline: string | null;
        skills: string[];
        experience: string | null;
        portfolio_url: string | null;
        resume_url: string | null;
      }
    | null;
};

export function ApplicantsBoard({
  jobId,
  jobTitle,
  applications,
  initialOpenId,
}: {
  jobId: string;
  jobTitle: string;
  applications: Applicant[];
  initialOpenId?: string;
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(initialOpenId ?? null);
  const [hireDialogFor, setHireDialogFor] = useState<Applicant | null>(null);

  const open = applications.find((a) => a.id === openId);

  const updateStatus = async (a: Applicant, newStatus: ApplicationStatus, note?: string) => {
    if (newStatus === 'hired') {
      setHireDialogFor(a);
      return;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from('applications')
      .update({ status: newStatus, status_note: note ?? null })
      .eq('id', a.id);
    if (error) toast.error(error.message);
    else {
      toast.success(`Status updated to ${newStatus}`);
      router.refresh();
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        {/* Kanban list */}
        <div>
          <Tabs defaultValue="all">
            <TabsList className="flex flex-wrap gap-1 h-auto">
              <TabsTrigger value="all">All ({applications.length})</TabsTrigger>
              {APPLICATION_STATUSES.map((s) => {
                const n = applications.filter((a) => a.status === s.value).length;
                return (
                  <TabsTrigger key={s.value} value={s.value}>
                    {s.label} ({n})
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <TabsContent value="all" className="mt-4">
              <ApplicantList
                applications={applications}
                openId={openId}
                onOpen={setOpenId}
              />
            </TabsContent>
            {APPLICATION_STATUSES.map((s) => (
              <TabsContent key={s.value} value={s.value} className="mt-4">
                <ApplicantList
                  applications={applications.filter((a) => a.status === s.value)}
                  openId={openId}
                  onOpen={setOpenId}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {/* Side panel */}
        <aside>
          {open ? (
            <ApplicantPanel
              applicant={open}
              onClose={() => setOpenId(null)}
              onStatusChange={(s) => updateStatus(open, s)}
            />
          ) : (
            <Card className="p-8 text-center text-sm text-[#6B7280]">
              <Briefcase className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
              Select an applicant to view details.
            </Card>
          )}
        </aside>
      </div>

      <HiringConfirmationDialog
        open={hireDialogFor !== null}
        onOpenChange={(o) => !o && setHireDialogFor(null)}
        applicant={hireDialogFor}
        jobId={jobId}
        jobTitle={jobTitle}
      />
    </>
  );
}

function ApplicantList({
  applications,
  openId,
  onOpen,
}: {
  applications: Applicant[];
  openId: string | null;
  onOpen: (id: string) => void;
}) {
  if (applications.length === 0) {
    return (
      <Card className="p-12 text-center text-sm text-[#6B7280]">
        No applicants in this stage.
      </Card>
    );
  }
  return (
    <div className="space-y-2">
      {applications.map((a) => {
        const isOpen = a.id === openId;
        const meta = APPLICATION_STATUSES.find((s) => s.value === a.status);
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => onOpen(a.id)}
            className={`w-full text-left ${isOpen ? '' : ''}`}
          >
            <Card
              className={`p-4 transition-all hover:shadow-soft-md ${
                isOpen ? 'ring-2 ring-[#0F766E] ring-offset-2' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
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
                    {a.seeker_details?.headline ?? a.seeker?.barangay ?? '—'}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <Badge className={meta?.color}>{meta?.label}</Badge>
                  <p className="text-[10px] text-[#6B7280] mt-1">
                    {timeAgo(a.applied_at)}
                  </p>
                </div>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}

function ApplicantPanel({
  applicant,
  onClose,
  onStatusChange,
}: {
  applicant: Applicant;
  onClose: () => void;
  onStatusChange: (s: ApplicationStatus) => void;
}) {
  const meta = APPLICATION_STATUSES.find((s) => s.value === applicant.status);
  return (
    <Card className="p-5 sticky top-24">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarFallback>{initials(applicant.seeker?.full_name)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-semibold text-[#0B1B2B]">
                {applicant.seeker?.full_name ?? 'Applicant'}
              </h3>
              {applicant.seeker?.is_verified && (
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              )}
            </div>
            {applicant.seeker_details?.headline && (
              <p className="text-xs text-[#6B7280]">
                {applicant.seeker_details.headline}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[#6B7280] hover:text-[#0B1B2B]"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2 text-sm text-[#6B7280] mb-4 pb-4 border-b border-[rgba(11,27,43,0.06)]">
        <p className="inline-flex items-center gap-2">
          <Mail className="w-4 h-4" /> {applicant.seeker?.email}
        </p>
        {applicant.seeker?.phone && (
          <p className="inline-flex items-center gap-2 ml-0">
            <Phone className="w-4 h-4" /> {applicant.seeker.phone}
          </p>
        )}
        {applicant.seeker?.barangay && (
          <p className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4" /> {applicant.seeker.barangay}
          </p>
        )}
      </div>

      {applicant.seeker_details?.skills && applicant.seeker_details.skills.length > 0 && (
        <div className="mb-4 pb-4 border-b border-[rgba(11,27,43,0.06)]">
          <p className="text-xs uppercase tracking-wider text-[#6B7280] mb-2">Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {applicant.seeker_details.skills.map((s) => (
              <Badge key={s} variant="muted" className="text-[10px]">
                {s}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {applicant.cover_letter && (
        <div className="mb-4 pb-4 border-b border-[rgba(11,27,43,0.06)]">
          <p className="text-xs uppercase tracking-wider text-[#6B7280] mb-2">
            Cover letter
          </p>
          <p className="text-sm text-[#0B1B2B] whitespace-pre-wrap">
            {applicant.cover_letter}
          </p>
        </div>
      )}

      {(applicant.resume_url || applicant.seeker_details?.resume_url) && (
        <div className="mb-4">
          <Button asChild variant="outline" size="sm" className="w-full">
            <a
              href={`/api/files/resume?path=${encodeURIComponent(applicant.resume_url ?? applicant.seeker_details!.resume_url!)}`}
              target="_blank"
              rel="noreferrer"
            >
              <FileText className="w-4 h-4" /> Open resume
            </a>
          </Button>
        </div>
      )}

      <div className="space-y-3 pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <Label>Move to stage</Label>
        <Select
          value={applicant.status}
          onValueChange={(v) => onStatusChange(v as ApplicationStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {APPLICATION_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {applicant.status !== 'hired' && (
          <Button
            variant="accent"
            className="w-full"
            onClick={() => onStatusChange('hired')}
          >
            <CheckCircle2 className="w-4 h-4" /> Confirm hire
          </Button>
        )}
      </div>
    </Card>
  );
}

function HiringConfirmationDialog({
  open,
  onOpenChange,
  applicant,
  jobId,
  jobTitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicant: Applicant | null;
  jobId: string;
  jobTitle: string;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!applicant) return null;

  const submit = async () => {
    setSubmitting(true);
    const supabase = createClient();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setSubmitting(false);
      toast.error('Not signed in');
      return;
    }

    // 1) Upload proof of payment / hiring confirmation if present
    let proofUrl: string | null = null;
    if (file) {
      const path = `${u.user.id}/${jobId}-${applicant.id}-${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage
        .from('proof-of-payment')
        .upload(path, file, { upsert: true });
      if (upErr) {
        setSubmitting(false);
        toast.error(upErr.message);
        return;
      }
      proofUrl = path;
    }

    // 2) Update application status → hired
    const { error: appErr } = await supabase
      .from('applications')
      .update({
        status: 'hired',
        status_note: notes || 'Hired via ZamboWorks',
      })
      .eq('id', applicant.id);
    if (appErr) {
      setSubmitting(false);
      toast.error(appErr.message);
      return;
    }

    // 3) Record transaction
    const { error: txErr } = await supabase.from('transactions').insert({
      job_id: jobId,
      application_id: applicant.id,
      employer_id: u.user.id,
      seeker_id: applicant.seeker!.id,
      type: 'hiring_confirmation',
      amount: amount ? Number(amount) : null,
      proof_url: proofUrl,
      notes: notes || null,
    });

    setSubmitting(false);
    if (txErr) {
      toast.error(txErr.message);
      return;
    }

    toast.success('Hire confirmed — applicant was notified.');
    onOpenChange(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm hire</DialogTitle>
          <DialogDescription>
            You&rsquo;re hiring <strong>{applicant.seeker?.full_name}</strong> for{' '}
            <strong>{jobTitle}</strong>. Upload proof of payment / a signed contract to
            generate a transaction record.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="amount">Agreed amount (₱, optional)</Label>
            <Input
              id="amount"
              type="number"
              min={0}
              placeholder="e.g. 15000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="e.g. Started Monday, weekly schedule…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Proof of payment / contract (optional)</Label>
            <Input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <p className="text-xs text-[#6B7280]">
              Stored privately. Only you and the applicant can view it.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} variant="accent" disabled={submitting}>
            {submitting ? 'Confirming…' : 'Confirm hire'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
