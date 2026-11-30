import { buttonClasses } from '#src/components/ui/button-variants.ts';
import { Spinner } from '#src/components/ui/spinner.tsx';

import type { ButtonHTMLAttributes, ReactElement } from 'react';
import type { ButtonVariantProps } from '#src/components/ui/button-variants.ts';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  loading?: boolean;
}

/**
 * Button built from the shared button variants, with a loading state.
 * @param props - Variant, size, loading flag and standard button attributes.
 */
export function Button({
  variant,
  size,
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
