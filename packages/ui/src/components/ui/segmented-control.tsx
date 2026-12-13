import { cva } from 'class-variance-authority';

import { controlHeight, controlText, focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { VariantProps } from 'class-variance-authority';
import type { ReactElement } from 'react';

const group = cva(
  'inline-flex items-center gap-0.5 rounded-control border border-border-control bg-background-subtle p-0.5',
  {
    variants: {
      size: {
        xs: controlHeight.xs,
        sm: controlHeight.sm,
        md: controlHeight.md,
        lg: controlHeight.lg,
      },
    },
    defaultVariants: { size: 'sm' },
  },
);

const option = cva('h-full rounded-[calc(var(--radius)-2px)] font-medium transition-colors', {
  variants: {
    size: {
      xs: `px-2 ${controlText.xs}`,
      sm: `px-2.5 ${controlText.sm}`,
      md: `px-3 ${controlText.md}`,
      lg: `px-3.5 ${controlText.lg}`,
    },
  },
  defaultVariants: { size: 'sm' },
});

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> extends VariantProps<typeof group> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/**
 * Single-choice control rendered as a row of buttons.
 * @param props - Accessible label, options, selected value, size and change handler.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  size,
  className,
}: SegmentedControlProps<T>): ReactElement {
  return (
    <div role="radiogroup" aria-label={label} className={cn(group({ size }), className)}>
      {options.map((item) => (
        <button
          key={item.value}
          type="button"
          role="radio"
          aria-checked={item.value === value}
          onClick={() => onChange(item.value)}
          className={cn(
            option({ size }),
            focusStyles,
            item.value === value
              ? 'bg-control-selected text-foreground shadow-[0_0_0_1px_var(--control-selected-border)]'
              : 'text-muted hover:bg-surface-hover hover:text-foreground',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
