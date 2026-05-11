import { HTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F766E]',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#0F766E] text-white',
        secondary: 'border-transparent bg-[#F5C26B] text-[#0B1B2B]',
        accent: 'border-transparent bg-[#F97316] text-white',
        success: 'border-transparent bg-[#16A34A] text-white',
        warning: 'border-transparent bg-[#EAB308] text-white',
        danger: 'border-transparent bg-[#DC2626] text-white',
        info: 'border-transparent bg-[#2563EB] text-white',
        outline: 'text-[#0B1B2B] border-[rgba(11,27,43,0.2)]',
        verified: 'border-transparent bg-[#16A34A] text-white',
        muted: 'border-transparent bg-[#F3F4F6] text-[#6B7280]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(({ className, variant, ...props }, ref) => (
  <div ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
));
Badge.displayName = 'Badge';

export { Badge, badgeVariants };
