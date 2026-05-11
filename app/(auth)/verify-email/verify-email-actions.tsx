'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export function VerifyEmailActions({ email }: { email?: string }) {
  const router = useRouter();
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);

  const resend = async () => {
    if (!email) {
      toast.error('No email address on file — please sign up again');
      return;
    }
    setResending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    setResending(false);
    if (error) toast.error(error.message);
    else toast.success('Verification email resent. Check your inbox.');
  };

  const refresh = async () => {
    setChecking(true);
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    setChecking(false);
    if (data.user?.email_confirmed_at) {
      toast.success("You're verified!");
      router.push('/dashboard');
      router.refresh();
    } else {
      toast.message('Still waiting for verification.');
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <Button onClick={resend} variant="primary" disabled={resending}>
        {resending ? 'Sending...' : 'Resend email'}
      </Button>
      <Button onClick={refresh} variant="outline" disabled={checking}>
        {checking ? 'Checking...' : "I've verified, continue"}
      </Button>
    </div>
  );
}
