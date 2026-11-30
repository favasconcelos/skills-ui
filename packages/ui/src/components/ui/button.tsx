import { buttonClasses } from '#src/components/ui/button-variants.ts';
import { Spinner } from '#src/components/ui/spinner.tsx';

import type { ButtonHTMLAttributes } from 'react';
import type { ButtonVariantProps } from '#src/components/ui/button-variants.ts';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  loading?: boolean;
}

export function Button({
  variant,
  size,
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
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
