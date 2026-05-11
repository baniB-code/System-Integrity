import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { requireProfile } from '@/lib/auth';
import { SeekerOnboardingForm } from './seeker-onboarding-form';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Set up your profile' };
export const dynamic = 'force-dynamic';

export default async function SeekerOnboardingPage() {
  const { profile } = await requireProfile(['seeker']);
  const supabase = createClient();
  const { data: seekerProfile } = await supabase
    .from('seeker_profiles')
    .select('*')
    .eq('id', profile.id)
    .maybeSingle();

  if (seekerProfile?.onboarded) redirect('/dashboard/seeker');

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <p className="text-sm text-[#0F766E] font-medium mb-2">
            Step 2 of 2 · Profile setup
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0B1B2B] mb-2">
            Tell us about your work
          </h1>
          <p className="text-sm text-[#6B7280]">
            This helps employers find you faster. You can edit anything later from your
            profile.
          </p>
        </div>
        <Card className="p-6 md:p-8">
          <SeekerOnboardingForm
            initial={{
              headline: seekerProfile?.headline ?? '',
              skills: seekerProfile?.skills ?? [],
              experience: seekerProfile?.experience ?? '',
              education: seekerProfile?.education ?? '',
              preferred_categories: seekerProfile?.preferred_categories ?? [],
              preferred_job_types: seekerProfile?.preferred_job_types ?? [],
              portfolio_url: seekerProfile?.portfolio_url ?? '',
            }}
          />
        </Card>
      </div>
    </div>
  );
}
