import { compareText } from '#src/lib/sort.ts';

import type { SearchResult } from '@skills-manager/shared';
import type { FirstDirections, Sort } from '#src/lib/sort.ts';

export type ResultSortKey = 'name' | 'source' | 'installs';

export type ResultSort = Sort<ResultSortKey>;

/** Most installed first. */
export const RESULT_FIRST_DIRECTIONS: FirstDirections<ResultSortKey> = { installs: 'desc' };

/**
 * Sorts search results by a column. Without a sort the API's relevance order is kept.
 * @param results - Results in relevance order.
 * @param sort - Active sort, or null for relevance.
 */
export function sortResults(
  results: readonly SearchResult[],
  sort: ResultSort | null,
): SearchResult[] {
  if (!sort) return [...results];
  const sign = sort.direction === 'asc' ? 1 : -1;

  function compare(a: SearchResult, b: SearchResult): number {
    switch (sort?.key) {
      case 'source':
        return compareText(a.source, b.source);
      case 'installs':
        return a.installs - b.installs;
      default:
        return compareText(a.name, b.name);
    }
  }

  return [...results].sort((a, b) => sign * compare(a, b) || compareText(a.name, b.name));
}
