import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { EmployerSignUpForm } from './employer-signup-form';

export const metadata: Metadata = { title: 'Create an Employer account' };

export default function EmployerSignUpPage() {
  return (
    <Card className="p-8">
      <div className="mb-8">
        <Link
          href="/signup"
          className="text-xs text-[#6B7280] hover:text-[#0F766E] mb-4 inline-block"
        >
          ← Change account type
        </Link>
        <h1 className="font-display text-2xl font-bold text-[#0B1B2B] mb-1">
          Create your Employer account
        </h1>
        <p className="text-sm text-[#6B7280]">
          Post jobs and hire qualified candidates in Zamboanga City.
        </p>
      </div>

      <EmployerSignUpForm />

      <div className="mt-6 text-center text-sm text-[#6B7280]">
        Already have an account?{' '}
        <Link href="/login" className="text-[#0F766E] font-medium hover:underline">
          Sign in
        </Link>
      </div>
    </Card>
  );
}
