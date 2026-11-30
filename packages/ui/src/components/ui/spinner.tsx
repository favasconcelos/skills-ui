import { LoaderCircle } from 'lucide-react';

import { cn } from '#src/lib/cn.ts';

import type { ReactElement } from 'react';

/**
 * Spinning loader icon.
 * @param props - Optional className.
 */
export function Spinner({ className }: { className?: string }): ReactElement {
  return <LoaderCircle aria-hidden className={cn('size-4 animate-spin', className)} />;
}
