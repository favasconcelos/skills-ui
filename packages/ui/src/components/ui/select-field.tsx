import type { VariantProps } from 'class-variance-authority';
import type { SelectHTMLAttributes } from 'react';

import { controlSize, fieldStyles, focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'>, VariantProps<typeof controlSize> {}

export function SelectField({ size, className, ...rest }: SelectFieldProps) {
  return (
    <select
      className={cn(fieldStyles, controlSize({ size }), focusStyles, 'w-auto pr-8', className)}
      {...rest}
    />
  );
}
