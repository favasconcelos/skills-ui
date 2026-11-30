import { cva } from 'class-variance-authority';

import { cn } from '#src/lib/cn.ts';

import type { VariantProps } from 'class-variance-authority';
import type { HTMLAttributes, ReactElement } from 'react';

const badge = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium',
  {
    variants: {
      tone: {
        neutral: 'border-border-control text-muted',
        info: 'border-info/30 bg-info/10 text-info',
        success: 'border-success/30 bg-success/10 text-success',
        warning: 'border-warning/30 bg-warning/10 text-warning',
        danger: 'border-danger/30 bg-danger/10 text-danger',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badge> {}

/**
 * Small status label coloured by tone.
 * @param props - Tone and standard span attributes.
 */
export function Badge({ tone, className, ...rest }: BadgeProps): ReactElement {
  return <span className={cn(badge({ tone }), className)} {...rest} />;
}
