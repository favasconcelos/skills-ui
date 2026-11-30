import type { VariantProps } from 'class-variance-authority';
import type { InputHTMLAttributes } from 'react';

import { controlSize, fieldStyles, focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof controlSize> {}

export function TextField({ size, className, type = 'text', ...rest }: TextFieldProps) {
  return (
    <input
      type={type}
      className={cn(fieldStyles, controlSize({ size }), focusStyles, className)}
      {...rest}
    />
  );
}
