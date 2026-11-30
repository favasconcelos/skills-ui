import { expect, test } from 'vite-plus/test';

import { AUTO_CHECK_TTL_MS, shouldAutoCheck } from '#src/lib/auto-check.ts';

import type { Job } from '@skills-manager/shared';

const NOW = new Date('2026-11-30T12:00:00.000Z').getTime();

function job(overrides: Partial<Job> = {}): Job {
  return {
    id: 'j',
    kind: 'check',
    label: '',
    scope: 'global',
    targets: [],
    status: 'succeeded',
    createdAt: new Date(NOW - 60_000).toISOString(),
    finishedAt: null,
    error: null,
    checkResult: null,
    ...overrides,
  };
}

test('shouldAutoCheck: checks when the server has never run a check', () => {
  // Arrange / Act / Assert
  expect(shouldAutoCheck([], 'global', NOW)).toBe(true);
  expect(shouldAutoCheck([job({ kind: 'update' })], 'global', NOW)).toBe(true);
});

test('shouldAutoCheck: reuses a recent check whatever its outcome', () => {
  // Arrange / Act / Assert
  expect(shouldAutoCheck([job()], 'global', NOW)).toBe(false);
  expect(shouldAutoCheck([job({ status: 'failed' })], 'global', NOW)).toBe(false);
  expect(shouldAutoCheck([job({ status: 'running' })], 'global', NOW)).toBe(false);
});

test('shouldAutoCheck: checks again once the last check is older than the TTL', () => {
  // Arrange
  const old = job({ createdAt: new Date(NOW - AUTO_CHECK_TTL_MS - 1).toISOString() });

  // Act / Assert
  expect(shouldAutoCheck([old], 'global', NOW)).toBe(true);
});

test('shouldAutoCheck: only checks of the same scope count', () => {
  // Arrange / Act / Assert
  expect(shouldAutoCheck([job({ scope: 'project' })], 'global', NOW)).toBe(true);
});
