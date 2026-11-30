import { controlSize, fieldStyles, focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { VariantProps } from 'class-variance-authority';
import type { InputHTMLAttributes, ReactElement } from 'react';

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof controlSize> {}

/**
 * Text input styled with the shared field tokens.
 * @param props - Size and standard input attributes.
 */
export function TextField({
  size,
  className,
  type = 'text',
  ...rest
}: TextFieldProps): ReactElement {
  return (
    <input
      type={type}
      className={cn(fieldStyles, controlSize({ size }), focusStyles, className)}
      {...rest}
    />
  );
}
