import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { EmployerProfileForm } from './employer-profile-form';
import { SettingsForm } from '@/app/dashboard/seeker/settings/settings-form';

export const metadata: Metadata = { title: 'Settings' };
export const dynamic = 'force-dynamic';

export default async function EmployerProfilePage() {
  const { profile } = await requireProfile(['employer']);
  const supabase = createClient();
  const { data: ep } = await supabase
    .from('employer_profiles')
    .select('*')
    .eq('id', profile.id)
    .maybeSingle();

  if (!ep) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Company settings
        </h1>
        <p className="text-sm text-[#6B7280]">
          Keep your business profile up to date — verified profiles convert 3× better.
        </p>
      </div>

      <Card className="p-6">
        <EmployerProfileForm profile={profile} employerProfile={ep} />
      </Card>

      <Card className="p-6">
        <SettingsForm
          initial={{
            email_notifications: profile.email_notifications,
            sms_notifications: profile.sms_notifications,
            email: profile.email,
            phone: profile.phone ?? '',
          }}
        />
      </Card>
    </div>
  );
}
