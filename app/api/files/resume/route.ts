import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Returns a short-lived signed URL for a resume PDF/doc in the `resumes` bucket.
 * Access is gated to:
 *   – the owning seeker, OR
 *   – any employer whose job the seeker has applied to, OR
 *   – an admin.
 *
 * RLS on storage already enforces this, but we resolve to a signed URL here so
 * the client never needs the service role key.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');
  if (!path) return NextResponse.json({ error: 'Missing path' }, { status: 400 });

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase.storage
    .from('resumes')
    .createSignedUrl(path, 60);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: error?.message ?? 'Unable to generate URL' },
      { status: 403 },
    );
  }

  return NextResponse.redirect(data.signedUrl);
}
