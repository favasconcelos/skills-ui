import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { Spinner } from '#src/components/ui/spinner.tsx';

import type { ReactElement, ReactNode } from 'react';

export interface PageShellProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  loading?: boolean;
  error?: unknown;
  children: ReactNode;
}

/**
 * Shared page frame that owns the title, actions, loading and error states.
 * @param props - Title, optional description and actions, loading flag and error.
 */
export function PageShell({
  title,
  description,
  actions,
  loading = false,
  error,
  children,
}: PageShellProps): ReactElement {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? <p className="mt-1 text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      {error ? <ErrorMessage error={error} /> : null}
      {loading ? (
        <div className="flex items-center gap-2 py-12 text-muted">
          <Spinner /> Loading…
        </div>
      ) : (
        children
      )}
    </section>
  );
}
