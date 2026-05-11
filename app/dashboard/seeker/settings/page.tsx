import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { requireProfile } from '@/lib/auth';
import { SettingsForm } from './settings-form';

export const metadata: Metadata = { title: 'Settings' };
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { profile } = await requireProfile(['seeker', 'employer']);
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Settings
        </h1>
        <p className="text-sm text-[#6B7280]">
          Control how ZamboWorks contacts you.
        </p>
      </div>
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
