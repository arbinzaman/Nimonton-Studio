import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide uppercase transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-beige text-charcoal border border-sand',
        gold: 'bg-gold-soft text-gold-deep border border-gold/30',
        rose: 'bg-rose-soft text-[#8C4E48] border border-rose-muted/30',
        sage: 'bg-sage-soft text-sage border border-sage/25',
        crimson: 'bg-crimson-soft text-crimson border border-crimson/25',
        dark: 'bg-charcoal text-cream',
        outline: 'border border-sand-dark text-stone-muted bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
