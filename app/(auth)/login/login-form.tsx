'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { loginSchema } from '@/lib/validators';
import type { z } from 'zod';

type FormValues = z.infer<typeof loginSchema>;

export function LoginForm({ nextUrl }: { nextUrl?: string }) {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword(values);
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    // Look up role to send to the right dashboard
    const userId = data.user?.id;
    let dashHref = '/dashboard/seeker';
    if (userId) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle<{ role: string }>();
      if (profile?.role === 'employer') dashHref = '/dashboard/employer';
      else if (profile?.role === 'admin') dashHref = '/dashboard/admin';
    }

    toast.success('Welcome back!');
    router.push(nextUrl || dashHref);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          leftIcon={<Mail className="w-4 h-4" />}
          placeholder="you@example.com"
          {...register('email')}
        />
        {errors.email && <p className="text-xs text-[#DC2626]">{errors.email.message}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/forgot-password" className="text-xs text-[#0F766E] hover:underline">
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type={showPw ? 'text' : 'password'}
          autoComplete="current-password"
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="hover:text-[#0F766E]"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...register('password')}
        />
        {errors.password && (
          <p className="text-xs text-[#DC2626]">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  );
}
