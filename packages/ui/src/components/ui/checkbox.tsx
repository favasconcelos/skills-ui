import { focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { InputHTMLAttributes } from 'react';

export function Checkbox({
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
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
