import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database';

type CookieToSet = { name: string; value: string; options?: CookieOptions };

/**
 * Refreshes the Supabase auth session on every request and guards
 * protected route groups based on role + verification state.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options ?? {}),
          );
        },
      },
    },
  );

  // IMPORTANT: getUser() — not getSession() — verifies the JWT.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  const isAuthRoute =
    path === '/login' ||
    path.startsWith('/signup') ||
    path === '/forgot-password' ||
    path === '/reset-password';

  const isDashboard = path.startsWith('/dashboard');
  const isOnboarding = path.startsWith('/onboarding');
  const isVerifyPage = path === '/verify-email';

  // Not signed in → block dashboard + onboarding
  if (!user && (isDashboard || isOnboarding)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', path);
    return NextResponse.redirect(url);
  }

  // Signed in → keep them out of auth pages
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  // Signed in but email not verified → force the verify gate
  // (Supabase Auth marks email_confirmed_at when the user clicks the link.)
  if (user && !user.email_confirmed_at && (isDashboard || isOnboarding)) {
    const url = request.nextUrl.clone();
    url.pathname = '/verify-email';
    return NextResponse.redirect(url);
  }

  // Role-gating happens in each dashboard layout (we read the profiles table).
  return supabaseResponse;
}
