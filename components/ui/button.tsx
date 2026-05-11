import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-[#0F766E] text-white hover:bg-[#0F766E]/90 shadow-soft',
        secondary: 'bg-[#F5C26B] text-[#0B1B2B] hover:bg-[#F5C26B]/90',
        accent: 'bg-[#F97316] text-white hover:bg-[#F97316]/90 shadow-soft',
        ghost: 'hover:bg-[#F3F4F6] text-[#0B1B2B]',
        destructive: 'bg-[#DC2626] text-white hover:bg-[#DC2626]/90',
        outline:
          'border border-[#0F766E] text-[#0F766E] hover:bg-[#0F766E]/10 bg-transparent',
        subtle: 'bg-[#0F766E]/10 text-[#0F766E] hover:bg-[#0F766E]/15',
        link: 'text-[#0F766E] underline-offset-4 hover:underline px-0 h-auto',
      },
      size: {
        default: 'h-11 px-6 py-2.5 text-sm',
        sm: 'h-9 px-4 py-2 text-sm',
        lg: 'h-12 px-8 py-3 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
