import { useMemo } from 'react';

import { Button } from '#src/components/ui/button.tsx';
import { zebraStyles } from '#src/components/ui/control-styles.ts';
import { EmptyState } from '#src/components/ui/empty-state.tsx';
import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { SortHeader } from '#src/components/ui/sort-header.tsx';
import { Spinner } from '#src/components/ui/spinner.tsx';
import { RESULT_FIRST_DIRECTIONS, sortResults } from '#src/features/add/sort-results.ts';
import { useSort } from '#src/hooks/use-sort.ts';
import { cn } from '#src/lib/cn.ts';
import { formatCount } from '#src/lib/format.ts';

import type { SearchResult } from '@skills-manager/shared';
import type { ReactElement } from 'react';
import type { ResultSortKey } from '#src/features/add/sort-results.ts';

const SOURCE_COLUMN = 'hidden w-64 shrink-0 sm:block';
const INSTALLS_COLUMN = 'flex w-24 shrink-0 justify-end';
const ACTION_COLUMN = 'w-24 shrink-0';

export interface SearchResultsProps {
  results: readonly SearchResult[] | undefined;
  loading: boolean;
  error: unknown;
  resolvingId: string | null;
  onPreview: (result: SearchResult) => void;
}

/**
 * Sortable list of registry search results.
 * @param props - Results, loading and error state, resolving id and preview handler.
 */
export function SearchResults({
  results,
  loading,
  error,
  resolvingId,
  onPreview,
}: SearchResultsProps): ReactElement | null {
  const { sort, toggle } = useSort<ResultSortKey>(null, RESULT_FIRST_DIRECTIONS);
  const sorted = useMemo(() => sortResults(results ?? [], sort), [results, sort]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-8 text-muted">
        <Spinner /> Searching skills.sh…
      </div>
    );
  }
  if (error) return <ErrorMessage error={error} />;
  if (!results) return null;
  if (results.length === 0) return <EmptyState title="No skills found" />;

  const header = { sort, onSort: toggle };

  return (
    <div className="overflow-hidden rounded-control border border-border">
      <div className="flex items-center gap-4 border-b border-border bg-background-subtle px-4 py-2">
        <SortHeader {...header} label="Skill" sortKey="name" className="min-w-0 flex-1" />
        <SortHeader {...header} label="Source" sortKey="source" className={SOURCE_COLUMN} />
        <SortHeader
          {...header}
          label="Installs"
          sortKey="installs"
          align="right"
          className={INSTALLS_COLUMN}
        />
        <div className={ACTION_COLUMN} />
      </div>
      <ul className="divide-y divide-border">
        {sorted.map((result) => (
          <li
            key={result.id}
            className={cn(
              'flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-hover',
              zebraStyles,
            )}
          >
            <p className="min-w-0 flex-1 truncate font-medium">{result.name}</p>
            <p className={`${SOURCE_COLUMN} truncate font-mono text-xs text-muted`}>
              {result.source}
            </p>
            <span className={`${INSTALLS_COLUMN} text-[13px] text-muted`}>
              {formatCount(result.installs)}
            </span>
            <div className={`${ACTION_COLUMN} flex justify-end`}>
              <Button
                size="sm"
                loading={resolvingId === result.id}
                disabled={resolvingId !== null}
                onClick={() => onPreview(result)}
              >
                Preview
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
