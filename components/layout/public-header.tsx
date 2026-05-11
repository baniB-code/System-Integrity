import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { UserMenu } from './user-menu';

export async function PublicHeader() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let displayName: string | null = null;
  let role: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, role, avatar_url')
      .eq('id', user.id)
      .maybeSingle<{ full_name: string; role: string; avatar_url: string | null }>();
    displayName = profile?.full_name ?? user.email ?? null;
    role = profile?.role ?? null;
  }

  return (
    <header className="bg-white border-b border-[rgba(11,27,43,0.05)] sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/jobs"
              className="text-sm text-[#0B1B2B] hover:text-[#0F766E] transition-colors"
            >
              Find Jobs
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm text-[#0B1B2B] hover:text-[#0F766E] transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/signup/employer"
              className="text-sm text-[#0B1B2B] hover:text-[#0F766E] transition-colors"
            >
              For Employers
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <UserMenu
                displayName={displayName ?? 'Account'}
                role={role}
                email={user.email ?? ''}
              />
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild variant="accent" size="sm">
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
