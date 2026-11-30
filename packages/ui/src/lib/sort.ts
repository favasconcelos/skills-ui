export type SortDirection = 'asc' | 'desc';

export interface Sort<K extends string> {
  key: K;
  direction: SortDirection;
}

/** Direction applied the first time a column is clicked; defaults to ascending. */
export type FirstDirections<K extends string> = Partial<Record<K, SortDirection>>;

/**
 * Computes the next sort when a column header is clicked: a new column starts in its first
 * direction, a second click flips it, and a third click returns to the initial sort.
 * @param current - Active sort, or null for the natural order.
 * @param key - Clicked column.
 * @param initial - Sort to return to (null for the natural order).
 * @param first - Per-column first direction.
 */
export function nextSort<K extends string>(
  current: Sort<K> | null,
  key: K,
  initial: Sort<K> | null,
  first: FirstDirections<K> = {},
): Sort<K> | null {
  const firstDirection = first[key] ?? 'asc';
  if (current?.key !== key) return { key, direction: firstDirection };
  if (current.direction === firstDirection) {
    return { key, direction: firstDirection === 'asc' ? 'desc' : 'asc' };
  }
  return initial;
}

/**
 * Compares text the way people expect: case-insensitive and numeric-aware ("a2" before "a10").
 * @param a - Left value.
 * @param b - Right value.
 */
export function compareText(a: string, b: string): number {
  return a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

/**
 * Builds a comparator that applies the direction but always sorts empty values last.
 * @param compare - Comparator for two present values.
 * @param direction - Sort direction.
 */
export function nullsLast<T>(
  compare: (a: T, b: T) => number,
  direction: SortDirection,
): (a: T | null | undefined, b: T | null | undefined) => number {
  const sign = direction === 'asc' ? 1 : -1;
  return (a, b) => {
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    return sign * compare(a, b);
  };
}
