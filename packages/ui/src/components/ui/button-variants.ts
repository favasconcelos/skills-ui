import { cva } from 'class-variance-authority';

import { controlSize, focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { VariantProps } from 'class-variance-authority';

const variants = cva(
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-control border font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-ui-out)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100',
  {
    variants: {
      variant: {
        primary: 'border-inverse bg-inverse text-inverse-foreground hover:bg-inverse-hover',
        secondary:
          'border-border-control bg-surface text-foreground hover:border-border-hover hover:bg-surface-hover',
        ghost: 'border-transparent text-muted hover:bg-surface-hover hover:text-foreground',
        danger:
          'border-border-control bg-surface text-danger hover:border-danger hover:bg-danger/10',
      },
    },
    defaultVariants: { variant: 'secondary' },
  },
);

export type ButtonVariantProps = VariantProps<typeof variants> & VariantProps<typeof controlSize>;

/**
 * Builds the class list for a button-like element.
 * @param props - Variant, size and an optional className merged last.
 */
export function buttonClasses({
  variant,
  size,
  className,
}: ButtonVariantProps & { className?: string }): string {
  return cn(variants({ variant }), controlSize({ size }), focusStyles, className);
}
