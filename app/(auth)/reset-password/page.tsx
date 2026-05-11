import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { ResetPasswordForm } from './reset-password-form';

export const metadata: Metadata = { title: 'Set a new password' };

export default function ResetPasswordPage() {
  return (
    <Card className="p-8">
      <div className="mb-6 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0B1B2B] mb-2">
          Set a new password
        </h1>
        <p className="text-sm text-[#6B7280]">
          Choose a password you haven&rsquo;t used before.
        </p>
      </div>
      <ResetPasswordForm />
    </Card>
  );
}
