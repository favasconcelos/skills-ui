import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { ActiveJobContext } from '#src/contexts/active-job-context.ts';
import { useAutoCheck } from '#src/hooks/use-auto-check.ts';
import { createTestQueryClient } from '#tests/helpers/create-test-query-client.ts';
import { PINNED_NOW, pinClock } from '#tests/helpers/pin-clock.ts';

import type { Job } from '@skills-manager/shared';
import type { ReactNode } from 'react';

pinClock();

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const config = {
  scopes: ['global'],
  defaultScope: 'global',
  cwd: '/x',
  skillsVersion: '1',
  autoCheck: true,
};

const recentCheck: Job = {
  id: 'c',
  kind: 'check',
  label: '',
  scope: 'global',
  targets: [],
  status: 'succeeded',
  createdAt: PINNED_NOW,
  finishedAt: null,
  error: null,
  checkResult: null,
};

function setup({
  autoCheck = true,
  jobs = [],
  hasTracked = true,
}: {
  autoCheck?: boolean;
  jobs?: Job[];
  hasTracked?: boolean;
}) {
  const openJob = vi.fn();
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : '';
    if (url === '/api/config') return Response.json({ ...config, autoCheck });
    if (url === '/api/jobs') return Response.json({ jobs });
    if (url === '/api/check' && init?.method === 'POST') {
      return Response.json(
        { job: { ...recentCheck, id: 'new', status: 'queued' } },
        { status: 202 },
      );
    }
    return new Response('not found', { status: 404 });
  });
  vi.stubGlobal('fetch', fetchMock);

  const client = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <ActiveJobContext.Provider value={{ activeJobId: null, openJob }}>
        {children}
      </ActiveJobContext.Provider>
    </QueryClientProvider>
  );
  renderHook(() => useAutoCheck('global', hasTracked), { wrapper });

  const checkCalls = () => fetchMock.mock.calls.filter(([input]) => input === '/api/check').length;
  return { checkCalls, openJob, fetchMock };
}

async function settled(fetchMock: ReturnType<typeof setup>['fetchMock']) {
  await waitFor(() => {
    const urls = fetchMock.mock.calls.map(([input]) => input);
    expect(urls).toContain('/api/config');
    expect(urls).toContain('/api/jobs');
  });
  await new Promise((resolve) => setTimeout(resolve, 50));
}

test('useAutoCheck: starts one check on first open without opening the activity panel', async () => {
  // Arrange / Act
  const { checkCalls, openJob, fetchMock } = setup({});

  // Assert
  await waitFor(() => expect(checkCalls()).toBe(1));
  await settled(fetchMock);
  expect(checkCalls()).toBe(1);
  expect(openJob).not.toHaveBeenCalled();
});

test('useAutoCheck: does nothing when the server disabled auto-check', async () => {
  // Arrange / Act
  const { checkCalls, fetchMock } = setup({ autoCheck: false });
  await settled(fetchMock);

  // Assert
  expect(checkCalls()).toBe(0);
});

test('useAutoCheck: reuses a recent check instead of running another', async () => {
  // Arrange / Act
  const { checkCalls, fetchMock } = setup({ jobs: [recentCheck] });
  await settled(fetchMock);

  // Assert
  expect(checkCalls()).toBe(0);
});

test('useAutoCheck: does nothing when no skill is tracked', async () => {
  // Arrange / Act
  const { checkCalls, fetchMock } = setup({ hasTracked: false });
  await settled(fetchMock);

  // Assert
  expect(checkCalls()).toBe(0);
});
