import type { ButtonHTMLAttributes } from 'react';

import { buttonClasses } from '#src/components/ui/button-variants.ts';
import type { ButtonVariantProps } from '#src/components/ui/button-variants.ts';
import { cn } from '#src/lib/cn.ts';

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  label: string;
}

const squareSize = { xs: 'w-6', sm: 'w-8', md: 'w-9', lg: 'w-10' } as const;

export function IconButton({
  variant = 'ghost',
  size = 'sm',
  label,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={buttonClasses({
        variant,
        size,
        className: cn('px-0', squareSize[size ?? 'sm'], className),
      })}
      {...rest}
    />
  );
}
