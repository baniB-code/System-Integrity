import Link from 'next/link';
import type { Metadata } from 'next';
import { Briefcase, UserRound } from 'lucide-react';
import { Card } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Create your account' };

export default function SignUpRoleChooser() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-2">
          Join ZamboWorks
        </h1>
        <p className="text-sm text-[#6B7280]">
          Tell us how you&rsquo;ll use the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/signup/seeker" className="group">
          <Card className="p-6 h-full hover:shadow-soft-lg hover:-translate-y-1 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mb-4">
              <UserRound className="w-7 h-7" />
            </div>
            <h3 className="font-semibold text-[#0B1B2B] group-hover:text-[#0F766E] transition-colors mb-1">
              I&rsquo;m looking for work
            </h3>
            <p className="text-sm text-[#6B7280]">
              Browse jobs in your barangay, apply with one click, and get notified the moment
              employers respond.
            </p>
          </Card>
        </Link>

        <Link href="/signup/employer" className="group">
          <Card className="p-6 h-full hover:shadow-soft-lg hover:-translate-y-1 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center mb-4">
              <Briefcase className="w-7 h-7" />
            </div>
            <h3 className="font-semibold text-[#0B1B2B] group-hover:text-[#0F766E] transition-colors mb-1">
              I&rsquo;m hiring
            </h3>
            <p className="text-sm text-[#6B7280]">
              Post unlimited jobs, review applicants, and get instant SMS + Email alerts when
              candidates apply.
            </p>
          </Card>
        </Link>
      </div>

      <div className="text-center text-sm text-[#6B7280]">
        Already have an account?{' '}
        <Link href="/login" className="text-[#0F766E] font-medium hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
