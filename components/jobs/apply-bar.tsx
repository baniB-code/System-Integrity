'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle2, Mail, Phone } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { applyToJob } from './apply-actions';

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending review',
  reviewed: 'Reviewed',
  shortlisted: 'Shortlisted',
  hired: 'Hired',
  rejected: 'Not selected',
};

export function ApplyBar({
  jobId,
  jobTitle,
  signedIn,
  role,
  emailVerified,
  existingApplication,
}: {
  jobId: string;
  jobTitle: string;
  signedIn: boolean;
  role: string | null;
  emailVerified: boolean;
  existingApplication: { id: string; status: string } | null;
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!signedIn) {
    return (
      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold text-[#0B1B2B] mb-1">
          Ready to apply?
        </h3>
        <p className="text-sm text-[#6B7280] mb-4">
          Sign in or create a free account to apply for &ldquo;{jobTitle}&rdquo;.
        </p>
        <div className="flex flex-col gap-2">
          <Button asChild variant="accent" size="lg">
            <Link href={`/login?next=/jobs/${jobId}`}>Sign in to apply</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/signup/seeker">Create an account</Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (role === 'employer') {
    return (
      <Card className="p-5">
        <p className="text-sm text-[#6B7280]">
          You&rsquo;re signed in as an employer, so you can&rsquo;t apply to jobs.
        </p>
      </Card>
    );
  }

  if (role === 'admin') {
    return (
      <Card className="p-5">
        <p className="text-sm text-[#6B7280]">Admin accounts can&rsquo;t apply to jobs.</p>
      </Card>
    );
  }

  if (!emailVerified) {
    return (
      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold text-[#0B1B2B] mb-1">
          Verify your email
        </h3>
        <p className="text-sm text-[#6B7280] mb-4">
          You must verify your email address before applying. Check your inbox or resend the
          confirmation.
        </p>
        <Button asChild variant="primary" className="w-full">
          <Link href="/verify-email">Open verification page</Link>
        </Button>
      </Card>
    );
  }

  if (existingApplication) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
          <h3 className="font-display text-lg font-semibold text-[#0B1B2B]">
            You&rsquo;ve applied
          </h3>
        </div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-[#6B7280]">Status</span>
          <Badge variant="muted">{STATUS_LABEL[existingApplication.status] ?? existingApplication.status}</Badge>
        </div>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/dashboard/seeker/applications/${existingApplication.id}`}>
            View application
          </Link>
        </Button>
      </Card>
    );
  }

  const submit = async () => {
    setSubmitting(true);
    const result = await applyToJob({ job_id: jobId, cover_letter: coverLetter });
    setSubmitting(false);
    if (!result.ok) {
      toast.error(result.error ?? 'Unable to submit your application');
      return;
    }
    toast.success('Application sent — the employer was notified by Email + SMS.');
    router.push(`/dashboard/seeker/applications/${result.applicationId}`);
    router.refresh();
  };

  return (
    <Card className="p-5">
      <h3 className="font-display text-lg font-semibold text-[#0B1B2B] mb-1">
        Apply for this job
      </h3>
      <p className="text-sm text-[#6B7280] mb-4">
        Personalise your application — employers respond faster to candidates who explain
        why they&rsquo;re a great fit.
      </p>

      {expanded && (
        <div className="space-y-2 mb-4">
          <Label htmlFor="cover_letter">Cover letter (optional)</Label>
          <Textarea
            id="cover_letter"
            placeholder="Hi! I&rsquo;m interested in this role because..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={6}
          />
        </div>
      )}

      <div className="flex flex-col gap-2 mb-4">
        {!expanded && (
          <Button onClick={() => setExpanded(true)} variant="outline" size="lg">
            Add a cover letter
          </Button>
        )}
        <Button onClick={submit} variant="accent" size="lg" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Apply now'}
        </Button>
      </div>

      <div className="rounded-xl bg-[#0F766E]/5 px-3 py-2 text-xs text-[#0F766E] flex items-center gap-2">
        <Mail className="w-3.5 h-3.5" /> + <Phone className="w-3.5 h-3.5" />
        <span>Employer will be notified instantly by Email and SMS</span>
      </div>
    </Card>
  );
}
