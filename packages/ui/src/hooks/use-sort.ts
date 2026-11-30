import { useCallback, useState } from 'react';

import { nextSort } from '#src/lib/sort.ts';

import type { FirstDirections, Sort } from '#src/lib/sort.ts';

export interface SortState<K extends string> {
  sort: Sort<K> | null;
  toggle: (key: K) => void;
}

/**
 * Holds the sort state of a table and cycles it when a column header is clicked.
 * @param initial - Sort to start with and to return to after the third click. Pass a stable value.
 * @param first - Per-column first direction (e.g. newest first for dates).
 */
export function useSort<K extends string>(
  initial: Sort<K> | null,
  first?: FirstDirections<K>,
): SortState<K> {
  const [sort, setSort] = useState<Sort<K> | null>(initial);

  const toggle = useCallback(
    (key: K) => setSort((current) => nextSort(current, key, initial, first)),
    [initial, first],
  );

  return { sort, toggle };
}
