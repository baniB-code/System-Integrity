import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a peso amount with thousands separators. Accepts null/undefined. */
export function formatPHP(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '—';
  return `₱${new Intl.NumberFormat('en-PH').format(amount)}`;
}

/** Human-readable salary range, e.g. "₱15,000 – ₱20,000 /month". */
export function formatSalary(
  min: number | null,
  max: number | null,
  period: string | null,
): string {
  const suffix = period ? ` /${period}` : '';
  if (min && max && min !== max) return `${formatPHP(min)} – ${formatPHP(max)}${suffix}`;
  if (min) return `${formatPHP(min)}${suffix}`;
  if (max) return `${formatPHP(max)}${suffix}`;
  return 'Negotiable';
}

/** Initials from a full name, e.g. "Maria Santos" → "MS". */
export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/** Compact relative time like "5 hours ago" without pulling a date lib for one helper. */
export function timeAgo(input: string | Date): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} minute${diffSec >= 120 ? 's' : ''} ago`;
  if (diffSec < 86400) {
    const h = Math.floor(diffSec / 3600);
    return `${h} hour${h > 1 ? 's' : ''} ago`;
  }
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}
