import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { SeekerProfileForm } from './seeker-profile-form';

export const metadata: Metadata = { title: 'Profile' };
export const dynamic = 'force-dynamic';

export default async function SeekerProfilePage() {
  const { profile } = await requireProfile(['seeker']);
  const supabase = createClient();
  const { data: sp } = await supabase
    .from('seeker_profiles')
    .select('*')
    .eq('id', profile.id)
    .maybeSingle();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Your profile
        </h1>
        <p className="text-sm text-[#6B7280]">
          A strong profile gets responses faster. Updates are saved instantly.
        </p>
      </div>

      <Card className="p-6 md:p-8">
        <SeekerProfileForm
          profile={profile}
          seekerProfile={
            sp ?? {
              id: profile.id,
              headline: null,
              skills: [],
              experience: null,
              education: null,
              resume_url: null,
              portfolio_url: null,
              preferred_categories: [],
              preferred_job_types: [],
              onboarded: false,
              created_at: '',
              updated_at: '',
            }
          }
        />
      </Card>
    </div>
  );
}
