import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/logo';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FAFAF7] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto mb-8 inline-flex">
          <Logo size="lg" />
        </div>
        <svg
          viewBox="0 0 200 120"
          className="w-48 h-auto mx-auto mb-6"
          aria-hidden
        >
          {/* Friendly vinta sail illustration */}
          <path d="M20 100 L180 100" stroke="#0F766E" strokeWidth="2" />
          <path d="M40 100 Q100 80 160 100 L150 110 L50 110 Z" fill="#0F766E" />
          <path d="M100 100 L100 30" stroke="#0B1B2B" strokeWidth="2" />
          <path d="M100 30 L150 90 L100 90 Z" fill="#F97316" />
          <path d="M100 35 L60 90 L100 90 Z" fill="#F5C26B" />
          <circle cx="100" cy="100" r="4" fill="#0B1B2B" />
        </svg>
        <h1 className="font-display text-5xl font-bold text-[#0B1B2B] mb-3">404</h1>
        <p className="text-lg text-[#6B7280] mb-6">
          This page sailed off-course. Let&rsquo;s get you back to shore.
        </p>
        <div className="flex gap-3 justify-center">
          <Button asChild variant="primary">
            <Link href="/">Go Home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/jobs">Browse Jobs</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
