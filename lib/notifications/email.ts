import { Resend } from 'resend';

/**
 * Resend wrapper. All transactional emails for ZamboWorks flow through here.
 * Configure RESEND_API_KEY + RESEND_FROM_EMAIL in `.env.local` /
 * Vercel project settings.
 */
const client = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.RESEND_FROM_EMAIL ?? 'ZamboWorks <noreply@example.com>';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export type SendEmailParams = {
  to: string | string[];
  subject: string;
  /** Plain-text fallback. If omitted, derived from `html`. */
  text?: string;
  html: string;
  replyTo?: string;
};

/**
 * Low-level send. Returns `{ ok: boolean, error?: string, id?: string }`.
 * Never throws — callers can fan-out to other channels (SMS / in-app) regardless.
 */
export async function sendEmail(params: SendEmailParams) {
  if (!client) {
    console.warn('[email] RESEND_API_KEY missing — skipping send to', params.to);
    return { ok: false, error: 'Email provider not configured' };
  }
  try {
    const res = await client.emails.send({
      from: FROM,
      to: Array.isArray(params.to) ? params.to : [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
      replyTo: params.replyTo,
    });
    if (res.error) return { ok: false, error: res.error.message };
    return { ok: true, id: res.data?.id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown email error' };
  }
}

// ── Branded HTML template helpers ─────────────────────────────────────────
const SHELL = (body: string) => /* html */ `
<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#FAFAF7;font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;color:#0B1B2B;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAF7;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(11,27,43,.06);">
        <tr><td style="padding:24px 32px;background:linear-gradient(135deg,#0F766E 0%,#0F766E 60%,#F97316 100%);color:white;">
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:20px;letter-spacing:-.01em;">
            Zambo<span style="opacity:.85">Works</span>
          </div>
          <div style="font-size:12px;opacity:.85;margin-top:4px;">Zamboanga City&rsquo;s employment portal</div>
        </td></tr>
        <tr><td style="padding:32px;">${body}</td></tr>
        <tr><td style="padding:20px 32px;background:#FAFAF7;border-top:1px solid rgba(11,27,43,.06);font-size:12px;color:#6B7280;">
          You&rsquo;re receiving this because you have a ZamboWorks account.
          Update notification preferences in your <a href="${APP_URL}/dashboard" style="color:#0F766E;text-decoration:none;">dashboard</a>.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#F97316;color:white;text-decoration:none;padding:12px 24px;border-radius:12px;font-weight:600;">${label}</a>`;

// ── Specific templates ────────────────────────────────────────────────────

export function emailVerification(name: string, link: string) {
  return {
    subject: 'Confirm your email — ZamboWorks',
    html: SHELL(/* html */ `
      <h1 style="margin:0 0 12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:24px;">Welcome aboard, ${escape(name)}!</h1>
      <p style="margin:0 0 24px;color:#6B7280;line-height:1.5;">
        Please confirm your email so you can start
        ${name ? '' : ''}applying for jobs (or hiring) on ZamboWorks.
      </p>
      <p style="margin:0 0 24px;">${button(link, 'Confirm email address')}</p>
      <p style="margin:0;font-size:12px;color:#6B7280;">If the button doesn&rsquo;t work, paste this URL: <br /><a href="${link}" style="color:#0F766E;word-break:break-all;">${link}</a></p>
    `),
  };
}

export function emailApplicationReceived(opts: {
  employerName: string;
  seekerName: string;
  jobTitle: string;
  link: string;
}) {
  return {
    subject: `New applicant: ${opts.jobTitle}`,
    html: SHELL(/* html */ `
      <h1 style="margin:0 0 12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:22px;">You have a new applicant</h1>
      <p style="margin:0 0 8px;color:#0B1B2B;">Hi ${escape(opts.employerName)},</p>
      <p style="margin:0 0 24px;color:#6B7280;line-height:1.5;">
        <strong>${escape(opts.seekerName)}</strong> just applied for your job
        <strong>"${escape(opts.jobTitle)}"</strong>.
      </p>
      <p style="margin:0 0 24px;">${button(opts.link, 'Review applicant')}</p>
      <p style="margin:0;font-size:12px;color:#6B7280;">
        Tip: respond within 48 hours to keep your average response time low — that boosts visibility on the job board.
      </p>
    `),
  };
}

export function emailApplicationStatusChanged(opts: {
  seekerName: string;
  jobTitle: string;
  status: string;
  link: string;
  note?: string | null;
}) {
  const headline =
    opts.status === 'hired'
      ? 'Congratulations — you were hired!'
      : opts.status === 'shortlisted'
        ? 'You were shortlisted!'
        : opts.status === 'reviewed'
          ? 'Your application was reviewed'
          : opts.status === 'rejected'
            ? 'Application update'
            : 'Application status updated';

  return {
    subject: `${headline} · ${opts.jobTitle}`,
    html: SHELL(/* html */ `
      <h1 style="margin:0 0 12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:22px;">${headline}</h1>
      <p style="margin:0 0 8px;color:#0B1B2B;">Hi ${escape(opts.seekerName)},</p>
      <p style="margin:0 0 16px;color:#6B7280;line-height:1.5;">
        Your application for <strong>"${escape(opts.jobTitle)}"</strong> is now
        <strong style="color:#0F766E;">${escape(opts.status)}</strong>.
      </p>
      ${
        opts.note
          ? `<div style="padding:16px;border-radius:12px;background:#F3F4F6;color:#0B1B2B;margin-bottom:24px;"><em>"${escape(opts.note)}"</em></div>`
          : ''
      }
      <p style="margin:0 0 24px;">${button(opts.link, 'Open application')}</p>
    `),
  };
}

export function emailHired(opts: {
  seekerName: string;
  employerName: string;
  jobTitle: string;
  link: string;
}) {
  return {
    subject: `You're hired — ${opts.jobTitle}`,
    html: SHELL(/* html */ `
      <h1 style="margin:0 0 12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:24px;">Congratulations, ${escape(opts.seekerName)}! 🎉</h1>
      <p style="margin:0 0 16px;color:#6B7280;line-height:1.5;">
        <strong>${escape(opts.employerName)}</strong> just confirmed hiring you for
        <strong>"${escape(opts.jobTitle)}"</strong>.
      </p>
      <p style="margin:0 0 24px;color:#6B7280;line-height:1.5;">
        They&rsquo;ll be in touch with the next steps. Once the engagement is complete, you can leave each other a review.
      </p>
      <p style="margin:0 0 24px;">${button(opts.link, 'View details')}</p>
    `),
  };
}

// Minimal HTML escape to keep templates safe with arbitrary names.
function escape(s: string | null | undefined) {
  return (s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
