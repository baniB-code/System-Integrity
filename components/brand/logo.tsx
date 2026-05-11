import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * ZamboWorks logo — a stylized vinta sail forming a Z.
 * Ported verbatim from the Figma Make export so visual identity stays consistent.
 */
export function Logo({
  className,
  href = '/',
  size = 'default',
  invert = false,
}: {
  className?: string;
  href?: string | null;
  size?: 'sm' | 'default' | 'lg';
  invert?: boolean;
}) {
  const sizes = { sm: 28, default: 40, lg: 56 } as const;
  const px = sizes[size];

  const inner = (
    <span className={cn('flex items-center gap-2', className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
        aria-hidden
      >
        <path
          d="M8 32L32 8M32 8L32 24M32 8L16 8"
          stroke="#0F766E"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 20L8 32L16 32"
          stroke="#F97316"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12 12C12 12 18 8 24 12" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span
        className={cn(
          'font-display text-xl font-bold tracking-tight',
          invert ? 'text-white' : 'text-[#0B1B2B]',
        )}
      >
        Zambo<span className="text-[#0F766E]">Works</span>
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex items-center">
      {inner}
    </Link>
  );
}
