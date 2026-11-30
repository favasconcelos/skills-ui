import { controlSize, fieldStyles, focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { VariantProps } from 'class-variance-authority';
import type { ReactElement, SelectHTMLAttributes } from 'react';

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'>, VariantProps<typeof controlSize> {}

/**
 * Native select styled with the shared field tokens.
 * @param props - Size and standard select attributes.
 */
export function SelectField({ size, className, ...rest }: SelectFieldProps): ReactElement {
  return (
    <select
      className={cn(fieldStyles, controlSize({ size }), focusStyles, 'w-auto pr-8', className)}
      {...rest}
    />
  );
}
