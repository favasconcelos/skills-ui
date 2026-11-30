import { CircleAlert } from 'lucide-react';

import { ApiClientError } from '#src/lib/api-client.ts';
import { cn } from '#src/lib/cn.ts';

export interface ErrorMessageProps {
  error: unknown;
  className?: string;
}

export function ErrorMessage({ error, className }: ErrorMessageProps) {
  const message = error instanceof Error ? error.message : 'Something went wrong.';
  const fix = error instanceof ApiClientError ? error.fix : undefined;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2 rounded-control border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger',
        className,
      )}
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div>
        <p>{message}</p>
        {fix ? <p className="mt-1 text-muted">{fix}</p> : null}
      </div>
    </div>
  );
}
