/**
 * Semaphore SMS wrapper for Philippine numbers.
 * https://semaphore.co/docs
 *
 * The docx (§ 1.3.2 Limitations) requires us to fall back to email-only
 * when Semaphore credits are exhausted or the service is down. The caller
 * receives a structured result so the orchestrator can act accordingly.
 */

const API_BASE = 'https://api.semaphore.co/api/v4';

export type SmsResult =
  | { ok: true; id?: string }
  | { ok: false; reason: 'not_configured' | 'invalid_number' | 'provider_error' | 'no_credits'; message?: string };

/**
 * Normalises an input phone number to the Semaphore-required format
 * (E.164 without the leading +; e.g. 09171234567 → 639171234567).
 * Returns null when the number does not look like a PH mobile.
 */
export function normalisePhPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  // 11-digit local: 09171234567 → 639171234567
  if (/^09\d{9}$/.test(digits)) return '63' + digits.slice(1);
  // 12-digit international: 639171234567
  if (/^639\d{9}$/.test(digits)) return digits;
  // 13-digit with leading 0: 09171234567 prefixed with 00
  if (/^00639\d{9}$/.test(digits)) return digits.slice(2);
  return null;
}

export async function sendSms(opts: { to: string; message: string }): Promise<SmsResult> {
  const apiKey = process.env.SEMAPHORE_API_KEY;
  const senderName = process.env.SEMAPHORE_SENDER_NAME ?? 'SEMAPHORE';

  if (!apiKey) {
    console.warn('[sms] SEMAPHORE_API_KEY missing — not sending');
    return { ok: false, reason: 'not_configured' };
  }

  const to = normalisePhPhone(opts.to);
  if (!to) return { ok: false, reason: 'invalid_number' };

  // Truncate to 160 chars (single SMS); longer messages get split + billed multiple times.
  const message = opts.message.slice(0, 160);

  try {
    const res = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        apikey: apiKey,
        number: to,
        message,
        sendername: senderName,
      }).toString(),
    });

    const text = await res.text();
    if (!res.ok) {
      // Semaphore returns 402 when out of credits.
      if (res.status === 402 || /credit/i.test(text)) {
        return { ok: false, reason: 'no_credits', message: text };
      }
      return { ok: false, reason: 'provider_error', message: text };
    }

    // Successful response is a JSON array; parse defensively.
    try {
      const data = JSON.parse(text);
      const id = Array.isArray(data) && data[0]?.message_id ? String(data[0].message_id) : undefined;
      return { ok: true, id };
    } catch {
      return { ok: true };
    }
  } catch (err) {
    return {
      ok: false,
      reason: 'provider_error',
      message: err instanceof Error ? err.message : 'unknown error',
    };
  }
}

// ── Templated SMS bodies (kept under 160 chars) ───────────────────────────

export function smsApplicationReceived(opts: { seekerName: string; jobTitle: string }) {
  const trimmed = opts.jobTitle.length > 40 ? opts.jobTitle.slice(0, 37) + '...' : opts.jobTitle;
  return `ZamboWorks: New applicant for "${trimmed}" — ${opts.seekerName}. Review now: zamboworks.app/dashboard`;
}
