import { expect, test } from 'vite-plus/test';

import { formatCount, formatRelative, sourceHref } from '#src/lib/format.ts';

const NOW = new Date('2026-11-30T12:00:00Z').getTime();

test('formatRelative: formats past timestamps with a pinned clock', () => {
  // Arrange / Act / Assert
  expect(formatRelative('2026-11-25T12:00:00Z', NOW)).toBe('5 days ago');
  expect(formatRelative('2026-11-30T11:59:50Z', NOW)).toBe('just now');
});

test('formatCount: uses compact notation', () => {
  // Arrange / Act / Assert
  expect(formatCount(944_037)).toBe('944K');
});

test('sourceHref: builds links for https clone URLs and GitHub shorthands only', () => {
  // Arrange / Act / Assert
  expect(sourceHref('a/b', 'https://github.com/a/b.git')).toBe('https://github.com/a/b');
  expect(sourceHref('a/b', null)).toBe('https://github.com/a/b');
  expect(sourceHref('git@host:a/b.git', 'git@host:a/b.git')).toBeNull();
});
