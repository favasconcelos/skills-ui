import { expect, test } from 'vite-plus/test';

import { compareText, nextSort, nullsLast } from '#src/lib/sort.ts';

import type { Sort } from '#src/lib/sort.ts';

type Key = 'name' | 'date';
const initial: Sort<Key> = { key: 'name', direction: 'asc' };

test('nextSort: a new column starts in its first direction', () => {
  // Arrange / Act / Assert
  expect(nextSort<Key>(initial, 'date', initial, { date: 'desc' })).toEqual({
    key: 'date',
    direction: 'desc',
  });
  expect(nextSort<Key>(null, 'date', null)).toEqual({ key: 'date', direction: 'asc' });
});

test('nextSort: clicking again flips the direction, a third click resets to the initial sort', () => {
  // Arrange
  const first = nextSort<Key>(null, 'date', null, { date: 'desc' });

  // Act
  const second = nextSort<Key>(first, 'date', null, { date: 'desc' });
  const third = nextSort<Key>(second, 'date', null, { date: 'desc' });

  // Assert
  expect(first).toEqual({ key: 'date', direction: 'desc' });
  expect(second).toEqual({ key: 'date', direction: 'asc' });
  expect(third).toBeNull();
});

test('compareText: is case-insensitive and numeric-aware', () => {
  // Arrange / Act
  const sorted = ['b10', 'B2', 'a'].sort(compareText);

  // Assert
  expect(sorted).toEqual(['a', 'B2', 'b10']);
});

test('nullsLast: keeps empty values last in both directions', () => {
  // Arrange
  const values = ['b', null, 'a'];
  const cmp = (direction: 'asc' | 'desc') => [...values].sort(nullsLast(compareText, direction));

  // Act / Assert
  expect(cmp('asc')).toEqual(['a', 'b', null]);
  expect(cmp('desc')).toEqual(['b', 'a', null]);
});
