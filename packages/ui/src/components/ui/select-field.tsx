import { ChevronDown } from 'lucide-react';

import {
  controlSize,
  fieldChevron,
  fieldChevronPadding,
  fieldStyles,
  focusStyles,
} from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { VariantProps } from 'class-variance-authority';
import type { ReactElement, SelectHTMLAttributes } from 'react';

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'>, VariantProps<typeof controlSize> {
  /** Extra classes for the wrapper that positions the chevron. */
  containerClassName?: string;
}

/**
 * Native select with a chevron that follows the shared control scale.
 * @param props - Size, wrapper classes and standard select attributes.
 */
export function SelectField({
  size,
  className,
  containerClassName,
  ...rest
}: SelectFieldProps): ReactElement {
  return (
    <div className={cn('group relative inline-flex', containerClassName)}>
      <select
        className={cn(
          fieldStyles,
          controlSize({ size }),
          focusStyles,
          'w-auto cursor-pointer appearance-none',
          fieldChevronPadding({ size }),
          className,
        )}
        {...rest}
      />
      <ChevronDown
        aria-hidden
        className={cn(
          fieldChevron({ size }),
          'group-hover:text-foreground group-focus-within:text-foreground',
        )}
      />
    </div>
  );
}
