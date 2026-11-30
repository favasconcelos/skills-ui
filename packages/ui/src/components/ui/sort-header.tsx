import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

import type { ReactElement } from 'react';
import type { Sort } from '#src/lib/sort.ts';

export interface SortHeaderProps<K extends string> {
  label: string;
  sortKey: K;
  sort: Sort<K> | null;
  onSort: (key: K) => void;
  align?: 'left' | 'right';
  className?: string;
}

/**
 * Column header button that shows and toggles the sort direction.
 * @param props - Label, sort key, current sort and change handler.
 */
export function SortHeader<K extends string>({
  label,
  sortKey,
  sort,
  onSort,
  align = 'left',
  className,
}: SortHeaderProps<K>): ReactElement {
  const active = sort?.key === sortKey;
  const Icon = !active ? ChevronsUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown;
  const description = active
    ? `${label}, sorted ${sort.direction === 'asc' ? 'ascending' : 'descending'}`
    : `Sort by ${label}`;

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        aria-label={description}
        className={cn(
          '-mx-1.5 inline-flex h-6 items-center gap-1 rounded-sm px-1.5 text-xs font-medium transition-colors',
          focusStyles,
          align === 'right' && 'flex-row-reverse',
          active ? 'text-foreground' : 'text-faint hover:text-foreground',
        )}
      >
        {label}
        <Icon aria-hidden className={cn('size-3', !active && 'opacity-60')} />
      </button>
    </div>
  );
}
