import type { ReactElement, ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

/**
 * Centered message for lists with nothing to show.
 * @param props - Title, optional description and action.
 */
export function EmptyState({ title, description, action }: EmptyStateProps): ReactElement {
  return (
    <div className="flex flex-col items-center gap-2 rounded-control border border-dashed border-border-control px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      {description ? <p className="max-w-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
