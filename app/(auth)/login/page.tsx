import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  return (
    <Card className="p-8">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0B1B2B] mb-2">Welcome back</h1>
        <p className="text-sm text-[#6B7280]">
          Sign in to continue your journey on ZamboWorks
        </p>
      </div>

      {searchParams.error && (
        <div className="mb-4 rounded-2xl bg-[#DC2626]/10 border border-[#DC2626]/20 px-4 py-3 text-sm text-[#DC2626]">
          {searchParams.error}
        </div>
      )}

      <LoginForm nextUrl={searchParams.next} />

      <div className="mt-6 text-center text-sm text-[#6B7280]">
        Don&rsquo;t have an account?{' '}
        <Link href="/signup" className="text-[#0F766E] font-medium hover:underline">
          Sign up
        </Link>
      </div>
    </Card>
  );
}
