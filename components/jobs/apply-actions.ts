'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { applicationSchema } from '@/lib/validators';

/**
 * Submit a job application. RLS ensures only verified seekers can insert,
 * and the DB trigger fans out in-app notifications + queues Email/SMS.
 * We additionally hit the dispatch route so Email/SMS happen right away.
 */
export async function applyToJob(input: { job_id: string; cover_letter?: string }) {
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message };

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: 'You must be signed in' };
  if (!user.email_confirmed_at) {
    return { ok: false as const, error: 'Please verify your email first' };
  }

  // Look up employer + seeker resume in one shot.
  const [{ data: job }, { data: seekerProfile }] = await Promise.all([
    supabase
      .from('jobs')
      .select('id, employer_id, status')
      .eq('id', parsed.data.job_id)
      .maybeSingle<{ id: string; employer_id: string; status: string }>(),
    supabase
      .from('seeker_profiles')
      .select('resume_url')
      .eq('id', user.id)
      .maybeSingle<{ resume_url: string | null }>(),
  ]);

  if (!job) return { ok: false as const, error: 'Job no longer available' };
  if (job.status !== 'open') return { ok: false as const, error: 'This job is closed' };

  const { data: inserted, error } = await supabase
    .from('applications')
    .insert({
      job_id: job.id,
      seeker_id: user.id,
      employer_id: job.employer_id,
      cover_letter: parsed.data.cover_letter ?? null,
      resume_url: seekerProfile?.resume_url ?? null,
    })
    .select('id')
    .single<{ id: string }>();

  if (error || !inserted) {
    if (error?.code === '23505') {
      return { ok: false as const, error: "You've already applied to this job" };
    }
    return { ok: false as const, error: error?.message ?? 'Could not submit application' };
  }

  // Trigger email/SMS dispatch for the employer-side notification the trigger just made.
  // (We look up the most recent notif for this employer/application combo.)
  await dispatchLatestNotificationFor(job.employer_id, 'application.received', inserted.id);

  revalidatePath(`/jobs/${job.id}`);
  revalidatePath('/dashboard/seeker/applications');
  revalidatePath('/dashboard/employer');
  return { ok: true as const, applicationId: inserted.id };
}

async function dispatchLatestNotificationFor(
  userId: string,
  type: string,
  applicationId: string,
) {
  const supabase = createClient();
  const { data: notif } = await supabase
    .from('notifications')
    .select('id, metadata')
    .eq('user_id', userId)
    .eq('type', type)
    .contains('metadata', { application_id: applicationId })
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle<{ id: string }>();

  if (!notif?.id) return;

  // Best-effort: fire-and-forget call to our own route handler.
  const url = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) return;
  try {
    await fetch(`${url}/api/notifications/dispatch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-zw-secret': secret },
      body: JSON.stringify({ notification_id: notif.id }),
    });
  } catch {
    // Already in DB as in-app notification, so worst case: no Email/SMS this time.
  }
}
