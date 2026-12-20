import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99]',
  {
    variants: {
      variant: {
        primary: 'bg-charcoal text-cream hover:bg-charcoal-soft shadow-subtle',
        gold: 'bg-gold text-cream hover:bg-gold-hover shadow-gold',
        secondary: 'bg-beige text-charcoal hover:bg-sand border border-sand',
        outline:
          'border border-sand-dark bg-transparent text-charcoal hover:bg-beige/70 hover:border-gold',
        ghost: 'text-charcoal hover:bg-beige/80',
        danger: 'bg-crimson text-cream hover:bg-crimson/90',
        link: 'text-gold-deep underline-offset-4 hover:underline p-0 h-auto rounded-none',
      },
      size: {
        sm: 'h-9 px-4 text-xs',
        md: 'h-11 px-6 text-sm',
        lg: 'h-12 px-8 text-sm tracking-wide',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { buttonVariants };
