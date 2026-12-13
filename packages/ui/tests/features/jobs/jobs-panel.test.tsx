import { QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { ActiveJobContext } from '#src/contexts/active-job-context.ts';
import { JobsPanel } from '#src/features/jobs/jobs-panel.tsx';
import { createTestQueryClient } from '#tests/helpers/create-test-query-client.ts';
import { FakeEventSource } from '#tests/helpers/fake-event-source.ts';

import type { Job } from '@skills-ui/shared';
import type { ReactNode } from 'react';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  FakeEventSource.reset();
});

function job(overrides: Partial<Job> & Pick<Job, 'id' | 'label'>): Job {
  return {
    kind: 'install',
    scope: 'global',
    targets: ['alpha'],
    status: 'running',
    createdAt: '2026-11-30T10:00:00.000Z',
    finishedAt: null,
    error: null,
    checkResult: null,
    ...overrides,
  };
}

function wrapperFor(activeJobId: string | null, openJob = vi.fn()) {
  const queryClient = createTestQueryClient();
  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ActiveJobContext.Provider value={{ activeJobId, openJob }}>
          {children}
        </ActiveJobContext.Provider>
      </QueryClientProvider>
    );
  }
  return { wrapper, openJob };
}

function stubJobs(initial: Job[]): { jobs: Job[] } {
  const state = { jobs: initial };
  vi.stubGlobal('EventSource', FakeEventSource);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url === '/api/jobs') return Response.json({ jobs: state.jobs });
      return new Response('not found', { status: 404 });
    }),
  );
  return state;
}

test('JobsPanel: streams the active job log and closes on completion', async () => {
  // Arrange
  const jobs = stubJobs([
    job({ id: 'job-1', label: 'Install alpha' }),
    job({ id: 'job-2', label: 'Remove beta', status: 'succeeded' }),
  ]);
  const { wrapper } = wrapperFor('job-1');
  render(<JobsPanel />, { wrapper });

  // Assert — active job expands the panel and shows the running count.
  expect(await screen.findByText('1 running')).toBeTruthy();
  await waitFor(() => expect(FakeEventSource.instances).toHaveLength(1));
  const source = FakeEventSource.last();
  expect(source.url).toBe('/api/jobs/job-1/events');

  // Act
  act(() => source.emit('log', { type: 'log', line: 'Installing alpha' }));

  // Assert
  expect(await screen.findByText(/Installing alpha/)).toBeTruthy();

  // Act
  jobs.jobs = [
    job({ id: 'job-1', label: 'Install alpha', status: 'succeeded' }),
    job({ id: 'job-2', label: 'Remove beta', status: 'succeeded' }),
  ];
  act(() => source.emit('status', { type: 'status', job: jobs.jobs[0] as Job }));

  // Assert
  expect(await screen.findByText('succeeded')).toBeTruthy();
  expect(source.closed).toBe(true);
});

test('JobsPanel: starts collapsed and only opens the stream when expanded', async () => {
  // Arrange
  stubJobs([job({ id: 'job-1', label: 'Install alpha', status: 'succeeded' })]);
  const { wrapper } = wrapperFor(null);
  render(<JobsPanel />, { wrapper });

  // Assert
  await screen.findByText('Activity');
  expect(FakeEventSource.instances).toHaveLength(0);

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Activity' }));

  // Assert
  await waitFor(() => expect(FakeEventSource.instances).toHaveLength(1));
  const source = FakeEventSource.last();

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Collapse activity' }));

  // Assert
  expect(source.closed).toBe(true);
});

test('JobsPanel: lists recent jobs and opens the one that was clicked', async () => {
  // Arrange
  stubJobs([
    job({ id: 'job-1', label: 'Install alpha', status: 'succeeded' }),
    job({ id: 'job-2', label: 'Remove beta', status: 'succeeded' }),
  ]);
  const { wrapper, openJob } = wrapperFor(null);
  render(<JobsPanel />, { wrapper });
  fireEvent.click(await screen.findByRole('button', { name: 'Activity' }));

  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Remove beta' }));

  // Assert
  expect(openJob).toHaveBeenCalledWith('job-2');
});

test('JobsPanel: renders nothing when there is no job history', () => {
  // Arrange
  stubJobs([]);

  // Act
  const { container } = render(<JobsPanel />, { wrapper: wrapperFor(null).wrapper });

  // Assert
  expect(container.innerHTML).toBe('');
  expect(FakeEventSource.instances).toHaveLength(0);
});
