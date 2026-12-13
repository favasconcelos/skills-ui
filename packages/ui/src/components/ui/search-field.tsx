import { Search } from 'lucide-react';

import { fieldIcon, fieldIconPadding } from '#src/components/ui/control-styles.ts';
import { TextField } from '#src/components/ui/text-field.tsx';
import { cn } from '#src/lib/cn.ts';

import type { ReactElement } from 'react';
import type { TextFieldProps } from '#src/components/ui/text-field.tsx';

export interface SearchFieldProps extends TextFieldProps {
  /** Extra classes for the wrapper that positions the icon and the input. */
  containerClassName?: string;
}

/**
 * Text field with a leading search icon, sized from the shared control scale.
 * @param props - Size, wrapper classes and standard input attributes.
 */
export function SearchField({
  size = 'md',
  containerClassName,
  className,
  ...rest
}: SearchFieldProps): ReactElement {
  return (
    <div className={cn('relative', containerClassName)}>
      <Search aria-hidden className={fieldIcon({ size })} />
      <TextField size={size} className={cn(fieldIconPadding({ size }), className)} {...rest} />
    </div>
  );
}
