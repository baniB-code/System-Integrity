/**
 * Notification orchestrator. The DB trigger inserts a row into `notifications`
 * for the in-app inbox. This module fans out to Email + SMS based on the
 * channels[] requested AND the user's notification preferences.
 *
 * Designed to be called from route handlers (POST /api/notifications/dispatch).
 */

import { createAdminClient } from '@/lib/supabase/server';
import {
  sendEmail,
  emailApplicationReceived,
  emailApplicationStatusChanged,
  emailHired,
} from './email';
import { sendSms, smsApplicationReceived } from './sms';

type Channel = 'in_app' | 'email' | 'sms';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export type DispatchResult = {
  notification_id: string;
  channels: Partial<Record<Channel, { ok: boolean; reason?: string }>>;
};

/**
 * Pulls the notification + recipient profile, then dispatches to the
 * requested channels. Idempotent at the in-app level (the row is already
 * persisted by the DB trigger). Re-running is safe.
 */
export async function dispatchNotification(notificationId: string): Promise<DispatchResult> {
  const supabase = createAdminClient();

  const { data: notif, error } = await supabase
    .from('notifications')
    .select('id, user_id, type, title, body, link, channels, metadata')
    .eq('id', notificationId)
    .single<{
      id: string;
      user_id: string;
      type: string;
      title: string;
      body: string | null;
      link: string | null;
      channels: Channel[];
      metadata: Record<string, unknown> | null;
    }>();

  if (error || !notif) {
    return { notification_id: notificationId, channels: {} };
  }

  const channels = notif.channels ?? ['in_app'];
  const result: DispatchResult['channels'] = {};

  // Already persisted in-app via the DB trigger
  if (channels.includes('in_app')) {
    result.in_app = { ok: true };
  }

  if (!channels.includes('email') && !channels.includes('sms')) {
    return { notification_id: notif.id, channels: result };
  }

  // Fetch recipient + their preferences
  const { data: recipient } = await supabase
    .from('profiles')
    .select('email, phone, full_name, email_notifications, sms_notifications')
    .eq('id', notif.user_id)
    .single<{
      email: string;
      phone: string | null;
      full_name: string;
      email_notifications: boolean;
      sms_notifications: boolean;
    }>();

  if (!recipient) return { notification_id: notif.id, channels: result };

  const fullLink = notif.link?.startsWith('http')
    ? notif.link
    : `${APP_URL}${notif.link ?? '/dashboard'}`;

  // ── Email ──────────────────────────────────────────────────────────────
  if (channels.includes('email') && recipient.email_notifications) {
    const tpl = renderEmail(notif.type, {
      to: recipient.email,
      name: recipient.full_name,
      title: notif.title,
      body: notif.body,
      link: fullLink,
      metadata: notif.metadata,
    });
    if (tpl) {
      const res = await sendEmail({ to: recipient.email, ...tpl });
      result.email = res.ok ? { ok: true } : { ok: false, reason: res.error };
    }
  }

  // ── SMS (with graceful fallback per docx § 1.3.2) ──────────────────────
  if (channels.includes('sms') && recipient.sms_notifications && recipient.phone) {
    const message = renderSms(notif.type, {
      title: notif.title,
      body: notif.body,
      metadata: notif.metadata,
    });
    if (message) {
      const res = await sendSms({ to: recipient.phone, message });
      result.sms = res.ok ? { ok: true } : { ok: false, reason: res.reason };

      // Fallback: if SMS failed AND email was not requested, send the email anyway.
      if (!res.ok && !channels.includes('email') && recipient.email_notifications) {
        const tpl = renderEmail(notif.type, {
          to: recipient.email,
          name: recipient.full_name,
          title: notif.title,
          body: notif.body,
          link: fullLink,
          metadata: notif.metadata,
        });
        if (tpl) {
          const eres = await sendEmail({ to: recipient.email, ...tpl });
          result.email = eres.ok
            ? { ok: true, reason: 'fallback_from_sms' }
            : { ok: false, reason: eres.error };
        }
      }
    }
  }

  return { notification_id: notif.id, channels: result };
}

// ── Template routing ──────────────────────────────────────────────────────

type RenderCtx = {
  to?: string;
  name: string;
  title: string;
  body: string | null;
  link: string;
  metadata: Record<string, unknown> | null;
};

function renderEmail(type: string, ctx: RenderCtx) {
  const md = ctx.metadata ?? {};
  switch (type) {
    case 'application.received':
      return emailApplicationReceived({
        employerName: ctx.name,
        seekerName: (md.seeker_name as string) ?? 'A candidate',
        jobTitle: (md.job_title as string) ?? ctx.title,
        link: ctx.link,
      });

    case 'application.status_changed':
      return emailApplicationStatusChanged({
        seekerName: ctx.name,
        jobTitle: (md.job_title as string) ?? 'your application',
        status: ((md.to as string) ?? 'updated').replace('_', ' '),
        link: ctx.link,
        note: (md.note as string) ?? null,
      });

    case 'application.hired':
      return emailHired({
        seekerName: ctx.name,
        employerName: (md.employer_name as string) ?? 'Your employer',
        jobTitle: (md.job_title as string) ?? '',
        link: ctx.link,
      });

    default:
      // Generic fallback — use the title/body that were already persisted.
      return {
        subject: ctx.title,
        html: `<p>${escape(ctx.body ?? ctx.title)}</p><p><a href="${ctx.link}">Open ZamboWorks</a></p>`,
      };
  }
}

function renderSms(type: string, ctx: { title: string; body: string | null; metadata: Record<string, unknown> | null }) {
  const md = ctx.metadata ?? {};
  switch (type) {
    case 'application.received':
      return smsApplicationReceived({
        seekerName: (md.seeker_name as string) ?? 'a candidate',
        jobTitle: (md.job_title as string) ?? 'a job',
      });
    default:
      return `ZamboWorks: ${ctx.title}`.slice(0, 160);
  }
}

function escape(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
