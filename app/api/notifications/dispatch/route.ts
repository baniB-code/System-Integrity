import { NextResponse, type NextRequest } from 'next/server';
import { dispatchNotification } from '@/lib/notifications/dispatch';

/**
 * POST /api/notifications/dispatch
 *   body: { notification_id: string }
 *
 * Called from server actions (and optionally a Supabase DB webhook) right
 * after an in-app notification row is created. Fans out to Email + SMS
 * according to the row's channels[].
 *
 * Secured by a shared secret header so untrusted callers can't trigger
 * arbitrary notifications.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const provided = req.headers.get('x-zw-secret');
  if (!secret || provided !== secret) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  let body: { notification_id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 });
  }
  if (!body.notification_id) {
    return NextResponse.json({ error: 'notification_id required' }, { status: 400 });
  }

  const result = await dispatchNotification(body.notification_id);
  return NextResponse.json(result);
}
