import Link from 'next/link';
import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { VerifyEmailActions } from './verify-email-actions';

export const metadata: Metadata = { title: 'Verify your email' };

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
  return (
    <Card className="p-8 text-center">
      <div className="w-20 h-20 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mx-auto mb-6">
        <Mail className="w-10 h-10" />
      </div>
      <h1 className="font-display text-2xl font-bold text-[#0B1B2B] mb-2">
        Check your inbox
      </h1>
      <p className="text-sm text-[#6B7280] mb-6">
        We sent a verification link to{' '}
        <span className="font-medium text-[#0B1B2B]">
          {searchParams.email ?? 'your email'}
        </span>
        . Click the link to activate your account and start using ZamboWorks.
      </p>

      <VerifyEmailActions email={searchParams.email} />

      <div className="mt-6 pt-6 border-t border-[rgba(11,27,43,0.08)] text-xs text-[#6B7280] space-y-2">
        <p>
          Wrong email?{' '}
          <Link href="/signup" className="text-[#0F766E] hover:underline">
            Sign up again
          </Link>
        </p>
        <p>
          Already verified?{' '}
          <Link href="/login" className="text-[#0F766E] hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      <p className="mt-6 text-xs text-[#6B7280]">
        Tip: check your <strong>Spam</strong> or <strong>Promotions</strong> folder if you
        don&rsquo;t see the email within 2 minutes.
      </p>
    </Card>
  );
}
