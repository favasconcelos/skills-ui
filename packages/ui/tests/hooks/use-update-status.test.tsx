import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { useUpdateStatus } from '#src/hooks/use-update-status.ts';
import { createTestQueryClient } from '#tests/helpers/create-test-query-client.ts';
import { pinClock } from '#tests/helpers/pin-clock.ts';

import type { Job } from '@skills-manager/shared';
import type { ReactNode } from 'react';

pinClock();

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function job(overrides: Partial<Job>): Job {
  return {
    id: crypto.randomUUID(),
    kind: 'check',
    label: '',
    scope: 'global',
    targets: [],
    status: 'succeeded',
    createdAt: '2026-11-30T10:00:00.000Z',
    finishedAt: '2026-11-30T10:00:05.000Z',
    error: null,
    checkResult: null,
    ...overrides,
  };
}

function renderWithJobs(jobs: Job[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify({ jobs }), { status: 200 })),
  );
  const client = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useUpdateStatus('global'), { wrapper });
}

test('useUpdateStatus: uses the latest successful check for the scope', async () => {
  // Arrange
  const jobs = [
    job({ checkResult: { outdated: ['a', 'b'], modified: [] } }),
    job({ scope: 'project', checkResult: { outdated: ['z'], modified: [] } }),
  ];

  // Act
  const { result } = renderWithJobs(jobs);

  // Assert
  await waitFor(() => expect([...result.current.outdated]).toEqual(['a', 'b']));
});

test('useUpdateStatus: drops skills updated after the check', async () => {
  // Arrange
  const jobs = [
    job({
      kind: 'update',
      targets: ['a'],
      finishedAt: '2026-11-30T10:05:00.000Z',
    }),
    job({ checkResult: { outdated: ['a', 'b'], modified: [] } }),
  ];

  // Act
  const { result } = renderWithJobs(jobs);

  // Assert
  await waitFor(() => expect([...result.current.outdated]).toEqual(['b']));
});

test('useUpdateStatus: an update-all after the check clears everything', async () => {
  // Arrange
  const jobs = [
    job({ kind: 'update', targets: [], finishedAt: '2026-11-30T10:05:00.000Z' }),
    job({ checkResult: { outdated: ['a', 'b'], modified: [] } }),
  ];

  // Act
  const { result } = renderWithJobs(jobs);

  // Assert
  await waitFor(() => expect(result.current.checkedAt).not.toBeNull());
  expect(result.current.outdated.size).toBe(0);
});
