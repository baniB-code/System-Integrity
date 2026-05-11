import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { ForgotPasswordForm } from './forgot-password-form';

export const metadata: Metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <Card className="p-8">
      <div className="mb-6 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0B1B2B] mb-2">
          Reset your password
        </h1>
        <p className="text-sm text-[#6B7280]">
          We&rsquo;ll email you a link to set a new password.
        </p>
      </div>
      <ForgotPasswordForm />
      <div className="mt-6 text-center text-sm text-[#6B7280]">
        Remembered it?{' '}
        <Link href="/login" className="text-[#0F766E] font-medium hover:underline">
          Sign in
        </Link>
      </div>
    </Card>
  );
}
