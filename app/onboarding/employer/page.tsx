import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { EmployerOnboardingForm } from './employer-onboarding-form';

export const metadata: Metadata = { title: 'Set up your business' };
export const dynamic = 'force-dynamic';

export default async function EmployerOnboardingPage() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();
  const { data: employerProfile } = await supabase
    .from('employer_profiles')
    .select('*')
    .eq('id', profile.id)
    .maybeSingle();

  if (employerProfile?.onboarded) redirect('/dashboard/employer');

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <p className="text-sm text-[#F97316] font-medium mb-2">Step 2 of 2 · Business setup</p>
          <h1 className="font-display text-3xl font-bold text-[#0B1B2B] mb-2">
            Tell us about your business
          </h1>
          <p className="text-sm text-[#6B7280]">
            Verified businesses receive 3× more applicants. Upload your business permit to
            unlock the verified badge.
          </p>
        </div>
        <Card className="p-6 md:p-8">
          <EmployerOnboardingForm
            initial={{
              company_description: employerProfile?.company_description ?? '',
              website: employerProfile?.website ?? '',
              industry: employerProfile?.industry ?? '',
              has_permit: Boolean(employerProfile?.business_permit_url),
              has_logo: Boolean(employerProfile?.company_logo_url),
            }}
          />
        </Card>
      </div>
    </div>
  );
}
