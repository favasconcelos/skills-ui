import { focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { InputHTMLAttributes, ReactElement } from 'react';

/**
 * Checkbox styled with the shared focus treatment.
 * @param props - Standard input attributes except `type`.
 */
export function Checkbox({
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>): ReactElement {
  return (
    <input
      type="checkbox"
      className={cn(
        'size-4 shrink-0 cursor-pointer rounded-[4px] accent-inverse disabled:opacity-50',
        focusStyles,
        className,
      )}
      {...rest}
    />
  );
}
