import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Supabase Auth redirect target. Used for:
 * - Email confirmation links
 * - Magic links
 * - Password reset
 *
 * Configure this URL in Supabase: Auth → URL Configuration → Redirect URLs:
 *   http://localhost:3000/auth/callback
 *   http://localhost:3001/auth/callback   (if Next picked 3001 because 3000 was busy)
 *   https://YOUR-DOMAIN/auth/callback
 */
export const dynamic = 'force-dynamic';

function normalizeNext(next: string): string {
  // Some older / mis-encoded links used `/onboarding?employer` instead of `/onboarding/employer`.
  if (next === '/onboarding?employer' || next === '/onboarding%3Femployer') {
    return '/onboarding/employer';
  }
  if (next === '/onboarding?seeker' || next === '/onboarding%3Fseeker') {
    return '/onboarding/seeker';
  }
  return next;
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = normalizeNext(url.searchParams.get('next') ?? '/dashboard');
  const type = url.searchParams.get('type');

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const errorUrl = new URL('/login', url.origin);
      errorUrl.searchParams.set('error', error.message);
      return NextResponse.redirect(errorUrl);
    }
  }

  // Password recovery → go to reset form
  if (type === 'recovery') {
    return NextResponse.redirect(new URL('/reset-password', url.origin));
  }

  // Default: route to the requested next URL (or dashboard).
  // The middleware will dispatch to /dashboard/seeker | /employer | /admin
  // based on the user's role.
  return NextResponse.redirect(new URL(next, url.origin));
}
